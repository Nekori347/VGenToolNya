
using System;
using System.Runtime.InteropServices;
using System.Security;
using System.Security.Cryptography;

public static class VGenReleaseKeyMaterial
{
    public static ECDsa Create() => ECDsa.Create(ECCurve.NamedCurves.nistP256);

    private static char[] ReadSecure(SecureString value)
    {
        if (value == null) throw new ArgumentNullException(nameof(value));
        IntPtr handle = Marshal.SecureStringToGlobalAllocUnicode(value);
        try {
            var result = new char[value.Length];
            for (int i = 0; i < result.Length; ++i) result[i] = (char)Marshal.ReadInt16(handle, i * 2);
            return result;
        } finally { Marshal.ZeroFreeGlobalAllocUnicode(handle); }
    }

    public static byte[] EncryptedBackup(ECDsa key, SecureString secret, SecureString confirmation)
    {
        char[] a = ReadSecure(secret), b = ReadSecure(confirmation);
        try {
            if (a.Length < 12 || a.Length > 300 || a.Length != b.Length)
                throw new InvalidOperationException("Use matching passphrases of at least 12 characters.");
            int difference = 0;
            for (int i = 0; i < a.Length; ++i) difference |= a[i] ^ b[i];
            if (difference != 0) throw new InvalidOperationException("Passphrases did not match.");
            return key.ExportEncryptedPkcs8PrivateKey(a.AsSpan(),
                new PbeParameters(PbeEncryptionAlgorithm.Aes256Cbc, HashAlgorithmName.SHA256, 600000));
        } finally { Array.Clear(a, 0, a.Length); Array.Clear(b, 0, b.Length); }
    }

    public static ECDsa RestoreEncrypted(byte[] data, SecureString secret)
    {
        char[] chars = ReadSecure(secret);
        var result = ECDsa.Create();
        try {
            result.ImportEncryptedPkcs8PrivateKey(chars.AsSpan(), data.AsSpan(), out int consumed);
            if (consumed != data.Length || result.KeySize != 256) throw new CryptographicException("Unexpected signing key type.");
            return result;
        } catch { result.Dispose(); throw; }
        finally { Array.Clear(chars, 0, chars.Length); }
    }

    public static ECDsa RestoreLocal(byte[] data)
    {
        var result = ECDsa.Create();
        try {
            result.ImportPkcs8PrivateKey(data.AsSpan(), out int consumed);
            if (consumed != data.Length || result.KeySize != 256) throw new CryptographicException("Unexpected signing key type.");
            return result;
        } catch { result.Dispose(); throw; }
    }

    public static void CheckRecovery(ECDsa expected, ECDsa recovered)
    {
        if (!CryptographicOperations.FixedTimeEquals(expected.ExportSubjectPublicKeyInfo(), recovered.ExportSubjectPublicKeyInfo()))
            throw new CryptographicException("Recovered signing public key did not match.");
        var challenge = RandomNumberGenerator.GetBytes(64);
        var sig = recovered.SignData(challenge, HashAlgorithmName.SHA256, DSASignatureFormat.IeeeP1363FixedFieldConcatenation);
        if (sig.Length != 64 || !expected.VerifyData(challenge, sig, HashAlgorithmName.SHA256, DSASignatureFormat.IeeeP1363FixedFieldConcatenation))
            throw new CryptographicException("Recovered key could not sign with the expected authority.");
    }
}
