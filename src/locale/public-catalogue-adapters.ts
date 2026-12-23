import type {Adapter,Slot} from './adapters';
import type {MessageDescriptor} from './resources';

type CatalogEntry=readonly [id:string,expected:string];
const catalogue:Record<string,CatalogEntry>={
 "illustrations": [
  "home.category.illustrations",
  "Illustrations"
 ],
 "2d-avatars": [
  "home.category.2d-avatars",
  "2D Avatars"
 ],
 "3d-models": [
  "home.category.3d-models",
  "3D Models"
 ],
 "emotes-badges": [
  "home.category.emotes-badges",
  "Emotes + Badges"
 ],
 "stream-assets": [
  "home.category.stream-assets",
  "Stream Assets"
 ],
 "branding-graphics": [
  "home.category.branding-graphics",
  "Branding + Graphics"
 ],
 "animation-videos": [
  "home.category.animation-videos",
  "Animation + Videos"
 ],
 "music-audio": [
  "home.category.music-audio",
  "Music + Audio"
 ],
 "writing": [
  "home.category.writing",
  "Writing"
 ],
 "physical-goods": [
  "home.category.physical-goods",
  "Physical Goods"
 ],
 "advice": [
  "home.category.advice",
  "Advice"
 ],
 "misc": [
  "home.category.misc",
  "Misc"
 ],
 "original-designs": [
  "home.category.original-designs",
  "Original Designs"
 ],
 "graphic-templates": [
  "home.category.graphic-templates",
  "Graphic Templates"
 ],
 "brushes-bases": [
  "home.category.brushes-bases",
  "Brushes + Bases"
 ],
 "educational": [
  "home.category.educational",
  "Educational"
 ],
 "graphics-assets": [
  "home.category.graphics",
  "Graphics + Assets"
 ],
 "video-assets": [
  "home.category.video-assets",
  "Video Assets"
 ],
 "games": [
  "home.category.games",
  "Games"
 ],
 "device-themes": [
  "home.category.device-themes",
  "Device Themes"
 ],
 "indie-games": [
  "home.category.indie-games",
  "Indie Games"
 ],
 "reading": [
  "home.category.reading",
  "Reading"
 ],
 "bots-software": [
  "home.category.bots-software",
  "Bots + Software"
 ]
};
const categories:Record<string,CatalogEntry>={
 "/category/character-illustrations": [
  "public.category.comm.character-illustrations",
  "Character Illustrations"
 ],
 "/category/chibi-illustrations": [
  "public.category.comm.chibi-illustrations",
  "Chibi Illustrations"
 ],
 "/category/custom-comics-creation": [
  "public.category.comm.custom-comics-creation",
  "Comics Creation"
 ],
 "/category/custom-backgrounds": [
  "public.category.comm.custom-backgrounds",
  "Backgrounds"
 ],
 "/category/custom-character-design": [
  "public.category.comm.custom-character-design",
  "Character Design"
 ],
 "/category/character-reference-sheets": [
  "public.category.comm.character-reference-sheets",
  "Character Reference Sheets"
 ],
 "/category/vtuber-model-art": [
  "public.category.comm.vtuber-model-art",
  "VTuber Model Art"
 ],
 "/category/chibi-vtuber-model-art": [
  "public.category.comm.chibi-vtuber-model-art",
  "Chibi VTuber Model Art"
 ],
 "/category/vtuber-model-rigging": [
  "public.category.comm.vtuber-model-rigging",
  "VTuber Model Rigging"
 ],
 "/category/chibi-vtuber-model-rigging": [
  "public.category.comm.chibi-vtuber-model-rigging",
  "Chibi VTuber Model Rigging"
 ],
 "/category/custom-vtuber-model-add-ons": [
  "public.category.comm.custom-vtuber-model-add-ons",
  "VTuber Model Add-ons"
 ],
 "/category/custom-pngtuber-giftuber-avatar": [
  "public.category.comm.custom-pngtuber-giftuber-avatar",
  "PNGtuber / GIFtuber Avatar"
 ],
 "/category/custom-vroid-model": [
  "public.category.comm.custom-vroid-model",
  "VRoid Model"
 ],
 "/category/custom-chibi-vroid-model": [
  "public.category.comm.custom-chibi-vroid-model",
  "Chibi VRoid Model"
 ],
 "/category/custom-3d-vtuber-models-vrchat-avatars": [
  "public.category.comm.custom-3d-vtuber-models-vrchat-avatars",
  "3D VTuber Models / VRChat Avatars"
 ],
 "/category/custom-3d-tracking-upgrades": [
  "public.category.comm.custom-3d-tracking-upgrades",
  "3D Tracking Upgrades"
 ],
 "/category/custom-3d-creatures-models": [
  "public.category.comm.custom-3d-creatures-models",
  "3D Creatures Models"
 ],
 "/category/custom-3d-worlds-environments": [
  "public.category.comm.custom-3d-worlds-environments",
  "3D Worlds / Environments"
 ],
 "/category/custom-emotes": [
  "public.category.comm.custom-emotes",
  "Emotes"
 ],
 "/category/custom-chat-stickers": [
  "public.category.comm.custom-chat-stickers",
  "Chat Stickers"
 ],
 "/category/custom-subscriber-badges": [
  "public.category.comm.custom-subscriber-badges",
  "Subscriber Badges"
 ],
 "/category/custom-vtuber-stream-props": [
  "public.category.comm.custom-vtuber-stream-props",
  "VTuber Stream Props"
 ],
 "/category/custom-vtuber-throwables": [
  "public.category.comm.custom-vtuber-throwables",
  "VTuber Throwables"
 ],
 "/category/custom-twitch-panels": [
  "public.category.comm.custom-twitch-panels",
  "Twitch Panels"
 ],
 "/category/custom-stream-overlays": [
  "public.category.comm.custom-stream-overlays",
  "Stream Overlays"
 ],
 "/category/custom-stream-alerts": [
  "public.category.comm.custom-stream-alerts",
  "Stream Alerts"
 ],
 "/category/custom-stinger-transitions": [
  "public.category.comm.custom-stinger-transitions",
  "Stinger Transitions"
 ],
 "/category/custom-logo-design": [
  "public.category.comm.custom-logo-design",
  "Logo Design"
 ],
 "/category/custom-video-thumbnail": [
  "public.category.comm.custom-video-thumbnail",
  "Video Thumbnail"
 ],
 "/category/custom-stream-schedule": [
  "public.category.comm.custom-stream-schedule",
  "Stream Schedule"
 ],
 "/category/custom-social-media-banner": [
  "public.category.comm.custom-social-media-banner",
  "Social Media Banner"
 ],
 "/category/custom-subathon-donothon-graphics": [
  "public.category.comm.custom-subathon-donothon-graphics",
  "Subathon / Donothon Graphics"
 ],
 "/category/custom-vtuber-model-reveal-graphics": [
  "public.category.comm.custom-vtuber-model-reveal-graphics",
  "VTuber Model Reveal Graphics"
 ],
 "/category/illustration-animation-animation-only": [
  "public.category.comm.illustration-animation-animation-only",
  "Illustration Animation (animation-only)"
 ],
 "/category/original-anime-cartoons-animations": [
  "public.category.comm.original-anime-cartoons-animations",
  "Original Anime / Cartoons / Animations"
 ],
 "/category/custom-music-videos": [
  "public.category.comm.custom-music-videos",
  "Music Videos"
 ],
 "/category/custom-trailers-teasers": [
  "public.category.comm.custom-trailers-teasers",
  "Trailers + Teasers"
 ],
 "/category/tiktok-shorts-reels-editing": [
  "public.category.comm.tiktok-shorts-reels-editing",
  "TikTok / Shorts / Reels Editing"
 ],
 "/category/vod-editing": [
  "public.category.comm.vod-editing",
  "VOD Editing"
 ],
 "/category/vocal-tuning": [
  "public.category.comm.vocal-tuning",
  "Vocal Tuning"
 ],
 "/category/full-mix": [
  "public.category.comm.full-mix",
  "Full Mix"
 ],
 "/category/custom-original-bgm-no-vocal": [
  "public.category.comm.custom-original-bgm-no-vocal",
  "Original BGM (no vocal)"
 ],
 "/category/custom-original-music-vocal": [
  "public.category.comm.custom-original-music-vocal",
  "Original Music (vocal)"
 ],
 "/category/custom-cover-instrumental-no-vocal": [
  "public.category.comm.custom-cover-instrumental-no-vocal",
  "Cover Instrumental (no vocal)"
 ],
 "/category/voice-over": [
  "public.category.comm.voice-over",
  "Voice Over"
 ],
 "/category/lore-writing": [
  "public.category.comm.lore-writing",
  "Lore Writing"
 ],
 "/category/script-writing": [
  "public.category.comm.script-writing",
  "Script Writing"
 ],
 "/category/story-writing": [
  "public.category.comm.story-writing",
  "Story Writing"
 ],
 "/category/lyric-writing": [
  "public.category.comm.lyric-writing",
  "Lyric Writing"
 ],
 "/category/translation": [
  "public.category.comm.translation",
  "Translation"
 ],
 "/category/lyrics-translation": [
  "public.category.comm.lyrics-translation",
  "Lyrics Translation"
 ],
 "/category/custom-acrylic-charms": [
  "public.category.comm.custom-acrylic-charms",
  "Acrylic Charms"
 ],
 "/category/custom-plushies": [
  "public.category.comm.custom-plushies",
  "Plushies"
 ],
 "/category/custom-figures": [
  "public.category.comm.custom-figures",
  "Figures"
 ],
 "/category/custom-posters-prints": [
  "public.category.comm.custom-posters-prints",
  "Posters + Prints"
 ],
 "/category/custom-drawings": [
  "public.category.comm.custom-drawings",
  "Drawings"
 ],
 "/category/custom-paintings": [
  "public.category.comm.custom-paintings",
  "Paintings"
 ],
 "/category/marketing-advice": [
  "public.category.comm.marketing-advice",
  "Marketing Advice"
 ],
 "/category/streaming-advice": [
  "public.category.comm.streaming-advice",
  "Streaming Advice"
 ],
 "/category/digital-illustration-advice": [
  "public.category.comm.digital-illustration-advice",
  "Digital Illustration Advice"
 ],
 "/category/music-production-advice": [
  "public.category.comm.music-production-advice",
  "Music Production Advice"
 ],
 "/category/career-advice": [
  "public.category.comm.career-advice",
  "Career Advice"
 ],
 "/category/personal-advice": [
  "public.category.comm.personal-advice",
  "Personal Advice"
 ],
 "/category/custom-minecraft-skins": [
  "public.category.comm.custom-minecraft-skins",
  "Minecraft Skins"
 ],
 "/category/custom-discord-bots": [
  "public.category.comm.custom-discord-bots",
  "Discord Bots"
 ],
 "/category/custom-game-ui": [
  "public.category.comm.custom-game-ui",
  "Game UI"
 ],
 "/category/custom-website-design": [
  "public.category.comm.custom-website-design",
  "Website Design"
 ],
 "/category/custom-mouse-cursors": [
  "public.category.comm.custom-mouse-cursors",
  "Mouse Cursors"
 ],
 "/shop/category/pre-made-character-designs": [
  "public.category.shop.pre-made-character-designs",
  "Character Designs"
 ],
 "/shop/category/pre-made-creature-designs": [
  "public.category.shop.pre-made-creature-designs",
  "Creature Designs"
 ],
 "/shop/category/pre-made-outfit-designs": [
  "public.category.shop.pre-made-outfit-designs",
  "Outfit Designs"
 ],
 "/shop/category/other-pre-made-original-designs": [
  "public.category.shop.other-pre-made-original-designs",
  "Other Original Designs"
 ],
 "/shop/category/pre-made-vtuber-models": [
  "public.category.shop.pre-made-vtuber-models",
  "Pre-made VTuber Models"
 ],
 "/shop/category/pre-made-chibi-vtuber-models": [
  "public.category.shop.pre-made-chibi-vtuber-models",
  "Pre-made Chibi VTuber Models"
 ],
 "/shop/category/pre-made-vtuber-model-add-ons": [
  "public.category.shop.pre-made-vtuber-model-add-ons",
  "Pre-made VTuber Model Add-ons"
 ],
 "/shop/category/pre-made-pngtuber-giftuber-avatars": [
  "public.category.shop.pre-made-pngtuber-giftuber-avatars",
  "Pre-made PNGtuber / GIFtuber Avatars"
 ],
 "/shop/category/customizable-vtuber-models": [
  "public.category.shop.customizable-vtuber-models",
  "Customizable VTuber Models"
 ],
 "/shop/category/customizable-chibi-vtuber-models": [
  "public.category.shop.customizable-chibi-vtuber-models",
  "Customizable Chibi VTuber Models"
 ],
 "/shop/category/pre-made-vroid-models": [
  "public.category.shop.pre-made-vroid-models",
  "VRoid Models"
 ],
 "/shop/category/vrchat-avatars": [
  "public.category.shop.vrchat-avatars",
  "VRChat Avatars"
 ],
 "/shop/category/3d-creatures-models": [
  "public.category.shop.3d-creatures-models",
  "3D Creatures Models"
 ],
 "/shop/category/3d-object-models": [
  "public.category.shop.3d-object-models",
  "3D Object Models"
 ],
 "/shop/category/3d-worlds-environments": [
  "public.category.shop.3d-worlds-environments",
  "3D Worlds / Environments"
 ],
 "/shop/category/pre-made-emotes": [
  "public.category.shop.pre-made-emotes",
  "Emotes"
 ],
 "/shop/category/pre-made-chat-stickers": [
  "public.category.shop.pre-made-chat-stickers",
  "Chat Stickers"
 ],
 "/shop/category/pre-made-subscriber-badges": [
  "public.category.shop.pre-made-subscriber-badges",
  "Subscriber Badges"
 ],
 "/shop/category/pre-made-vtuber-stream-props": [
  "public.category.shop.pre-made-vtuber-stream-props",
  "VTuber Stream Props"
 ],
 "/shop/category/twitch-panels": [
  "public.category.shop.twitch-panels",
  "Twitch Panels"
 ],
 "/shop/category/stream-overlays": [
  "public.category.shop.stream-overlays",
  "Stream Overlays"
 ],
 "/shop/category/stream-alerts": [
  "public.category.shop.stream-alerts",
  "Stream Alerts"
 ],
 "/shop/category/stinger-transitions": [
  "public.category.shop.stinger-transitions",
  "Stinger Transitions"
 ],
 "/shop/category/stream-widgets": [
  "public.category.shop.stream-widgets",
  "Stream Widgets"
 ],
 "/shop/category/logo-design-templates": [
  "public.category.shop.logo-design-templates",
  "Logo Design Templates"
 ],
 "/shop/category/video-thumbnail-templates": [
  "public.category.shop.video-thumbnail-templates",
  "Video Thumbnail Templates"
 ],
 "/shop/category/stream-schedule-templates": [
  "public.category.shop.stream-schedule-templates",
  "Stream Schedule Templates"
 ],
 "/shop/category/social-media-banner-templates": [
  "public.category.shop.social-media-banner-templates",
  "Social Media Banner Templates"
 ],
 "/shop/category/tournament-graphic-templates": [
  "public.category.shop.tournament-graphic-templates",
  "Tournament Graphic Templates"
 ],
 "/shop/category/subathon-donothon-graphic-templates": [
  "public.category.shop.subathon-donothon-graphic-templates",
  "Subathon / Donothon Graphic Templates"
 ],
 "/shop/category/pens-brushes": [
  "public.category.shop.pens-brushes",
  "Pens + Brushes"
 ],
 "/shop/category/stamps": [
  "public.category.shop.stamps",
  "Stamps"
 ],
 "/shop/category/poses-references": [
  "public.category.shop.poses-references",
  "Poses + References"
 ],
 "/shop/category/ych-bases": [
  "public.category.shop.ych-bases",
  "YCH Bases"
 ],
 "/shop/category/animation-bases": [
  "public.category.shop.animation-bases",
  "Animation Bases"
 ],
 "/shop/category/other-illustration-tools": [
  "public.category.shop.other-illustration-tools",
  "Other Illustration Tools"
 ],
 "/shop/category/pre-made-backgrounds": [
  "public.category.shop.pre-made-backgrounds",
  "Backgrounds"
 ],
 "/shop/category/stock-character-illustrations": [
  "public.category.shop.stock-character-illustrations",
  "Character Illustrations"
 ],
 "/shop/category/royalty-free-royalty-free-bgm-no-vocal": [
  "public.category.shop.royalty-free-royalty-free-bgm-no-vocal",
  "Royalty-Free BGM (no vocal)"
 ],
 "/shop/category/royalty-free-royalty-free-music-vocal": [
  "public.category.shop.royalty-free-royalty-free-music-vocal",
  "Royalty-Free Music (vocal)"
 ],
 "/shop/category/cover-instrumental-no-vocal": [
  "public.category.shop.cover-instrumental-no-vocal",
  "Cover Instrumental (no vocal)"
 ],
 "/shop/category/harmony-guides": [
  "public.category.shop.harmony-guides",
  "Harmony Guides"
 ],
 "/shop/category/other-royalty-free-voice-works": [
  "public.category.shop.other-royalty-free-voice-works",
  "Other Voice Works"
 ],
 "/shop/category/royalty-free-sound-alerts-effects": [
  "public.category.shop.royalty-free-sound-alerts-effects",
  "Sound Alerts + Effects"
 ],
 "/shop/category/wallpapers": [
  "public.category.shop.wallpapers",
  "Wallpapers"
 ],
 "/shop/category/app-icons": [
  "public.category.shop.app-icons",
  "App Icons"
 ],
 "/shop/category/iphone-android-themes": [
  "public.category.shop.iphone-android-themes",
  "iPhone / Android Themes"
 ],
 "/shop/category/ipad-tablet-themes": [
  "public.category.shop.ipad-tablet-themes",
  "iPad / Tablet Themes"
 ],
 "/shop/category/mouse-cursors": [
  "public.category.shop.mouse-cursors",
  "Mouse Cursors"
 ],
 "/shop/category/stream-deck-icons": [
  "public.category.shop.stream-deck-icons",
  "Stream Deck Icons"
 ],
 "/shop/category/indie-games": [
  "public.category.shop.indie-games",
  "Indie Games"
 ],
 "/shop/category/comics": [
  "public.category.shop.comics",
  "Comics"
 ],
 "/shop/category/light-novels": [
  "public.category.shop.light-novels",
  "Light Novels"
 ],
 "/shop/category/ebooks": [
  "public.category.shop.ebooks",
  "eBooks"
 ],
 "/shop/category/discord-bots": [
  "public.category.shop.discord-bots",
  "Discord Bots"
 ],
 "/shop/category/vtubing-software": [
  "public.category.shop.vtubing-software",
  "VTubing Software"
 ],
 "/shop/category/other-bots": [
  "public.category.shop.other-bots",
  "Other Bots"
 ],
 "/shop/category/game-dev-software": [
  "public.category.shop.game-dev-software",
  "Game Dev Software"
 ],
 "/shop/category/other-software": [
  "public.category.shop.other-software",
  "Other Software"
 ],
 "/shop/category/carrd-templates": [
  "public.category.shop.carrd-templates",
  "Carrd Templates"
 ],
 "/shop/category/notion-templates": [
  "public.category.shop.notion-templates",
  "Notion Templates"
 ],
 "/shop/category/pre-made-campaigns": [
  "public.category.shop.pre-made-campaigns",
  "Campaigns"
 ],
 "/shop/category/minecraft-skins": [
  "public.category.shop.minecraft-skins",
  "Minecraft Skins"
 ],
 "/shop/category/music-video-templates": [
  "public.category.shop.music-video-templates",
  "Music Video Templates"
 ],
 "/shop/category/intro-outro-video-templates": [
  "public.category.shop.intro-outro-video-templates",
  "Intro + Outro Video Templates"
 ],
 "/shop/category/illustration-learning-files": [ "public.category.shop.illustration-learning-files", "Illustration Learning Files" ],
 "/shop/category/live2d-learning-files": [ "public.category.shop.live2d-learning-files", "Live2D Learning Files" ],
 "/shop/category/illustration-tutorials": [ "public.category.shop.illustration-tutorials", "Illustration Tutorials" ],
 "/shop/category/live2d-rigging-tutorials": [ "public.category.shop.live2d-rigging-tutorials", "Live2D Rigging Tutorials" ],
 "/shop/category/3d-modelling-tutorials": [ "public.category.shop.3d-modelling-tutorials", "3D Modelling Tutorials" ],
 "/shop/category/video-editing-tutorials": [ "public.category.shop.video-editing-tutorials", "Video Editing Tutorials" ]
};
const categoryFilterTaxonomy=new Map<string,CatalogEntry>([
 ...Object.values(catalogue).map(entry=>[entry[1],entry] as const),
 ...Object.entries(categories).filter(([href])=>href.startsWith('/category/')).map(([,entry])=>[entry[1],entry] as const),
  ["What type of service are you looking for?",["public.commission.taxonomy.what-type-of-service-are-you-looking-for","What type of service are you looking for?"]],
 ["For Existing Designs",["public.commission.taxonomy.for-existing-designs","For Existing Designs"]],
 ["New Custom Design",["public.commission.taxonomy.new-custom-design","New Custom Design"]],
 ["Reference Sheets",["public.commission.taxonomy.reference-sheets","Reference Sheets"]],
 ["2D VTuber Model Art",["public.commission.taxonomy.2d-vtuber-model-art","2D VTuber Model Art"]],
 ["2D VTuber Model Rigging",["public.commission.taxonomy.2d-vtuber-model-rigging","2D VTuber Model Rigging"]],
 ["2D VTuber Model Add-ons",["public.commission.taxonomy.2d-vtuber-model-add-ons","2D VTuber Model Add-ons"]],
 ["Reactive Avatars",["public.commission.taxonomy.reactive-avatars","Reactive Avatars"]],
 ["VRoid Models",["public.commission.taxonomy.vroid-models","VRoid Models"]],
 ["3D Character Models",["public.commission.taxonomy.3d-character-models","3D Character Models"]],
 ["3D VTuber Add-ons",["public.commission.taxonomy.3d-vtuber-add-ons","3D VTuber Add-ons"]],
 ["3D Modelling",["public.commission.taxonomy.3d-modelling","3D Modelling"]],
 ["Badges",["public.commission.taxonomy.badges","Badges"]],
 ["VTubers",["public.commission.taxonomy.vtubers","VTubers"]],
 ["All Streamers",["public.commission.taxonomy.all-streamers","All Streamers"]],
 ["Branding",["public.commission.taxonomy.branding","Branding"]],
 ["Graphic Design",["public.commission.taxonomy.graphic-design","Graphic Design"]],
 ["Event Graphics",["public.commission.taxonomy.event-graphics","Event Graphics"]],
 ["Packaging Design",["public.commission.taxonomy.packaging-design","Packaging Design"]],
 ["Related",["public.commission.taxonomy.related","Related"]],
 ["Existing Image Animation",["public.commission.taxonomy.existing-image-animation","Existing Image Animation"]],
 ["Animation Creation",["public.commission.taxonomy.animation-creation","Animation Creation"]],
 ["Video Creation",["public.commission.taxonomy.video-creation","Video Creation"]],
 ["Video Editing",["public.commission.taxonomy.video-editing","Video Editing"]],
 ["Audio Engineering",["public.commission.taxonomy.audio-engineering","Audio Engineering"]],
 ["Music Creation",["public.commission.taxonomy.music-creation","Music Creation"]],
 ["Voice + Sound Effects",["public.commission.taxonomy.voice-sound-effects","Voice + Sound Effects"]],
 ["Creative Writing",["public.commission.taxonomy.creative-writing","Creative Writing"]],
 ["Small Batch Production",["public.commission.taxonomy.small-batch-production","Small Batch Production"]],
 ["Traditional Arts + Crafts",["public.commission.taxonomy.traditional-arts-crafts","Traditional Arts + Crafts"]],
 ["Business",["public.commission.taxonomy.business","Business"]],
 ["Skill",["public.commission.taxonomy.skill","Skill"]],
 ["Life",["public.commission.taxonomy.life","Life"]],
 ["Game Mods",["public.commission.taxonomy.game-mods","Game Mods"]],
 ["Coding",["public.commission.taxonomy.coding","Coding"]],
 ["UI / UX Design",["public.commission.taxonomy.ui-ux-design","UI / UX Design"]],
 ["Creature Illustrations",["public.commission.taxonomy.creature-illustrations","Creature Illustrations"]],
 ["Other Illustrations",["public.commission.taxonomy.other-illustrations","Other Illustrations"]],
 ["Creature Design",["public.commission.taxonomy.creature-design","Creature Design"]],
 ["Outfit Design",["public.commission.taxonomy.outfit-design","Outfit Design"]],
 ["Other Original Design",["public.commission.taxonomy.other-original-design","Other Original Design"]],
 ["Creature Reference Sheets",["public.commission.taxonomy.creature-reference-sheets","Creature Reference Sheets"]],
 ["Other Reference Sheets",["public.commission.taxonomy.other-reference-sheets","Other Reference Sheets"]],
 ["Creature Model Art",["public.commission.taxonomy.creature-model-art","Creature Model Art"]],
 ["Other 2D VTuber Model Art",["public.commission.taxonomy.other-2d-vtuber-model-art","Other 2D VTuber Model Art"]],
 ["Creature Model Rigging",["public.commission.taxonomy.creature-model-rigging","Creature Model Rigging"]],
 ["Other VTuber Model Rigging",["public.commission.taxonomy.other-vtuber-model-rigging","Other VTuber Model Rigging"]],
 ["2D Tracking Upgrades",["public.commission.taxonomy.2d-tracking-upgrades","2D Tracking Upgrades"]],
 ["Other 2D VTuber Model Add-ons",["public.commission.taxonomy.other-2d-vtuber-model-add-ons","Other 2D VTuber Model Add-ons"]],
 ["Chibi PNGtuber / GIFtuber Avatar",["public.commission.taxonomy.chibi-pngtuber-giftuber-avatar","Chibi PNGtuber / GIFtuber Avatar"]],
 ["Creature PNGtuber / GIFtuber Avatar",["public.commission.taxonomy.creature-pngtuber-giftuber-avatar","Creature PNGtuber / GIFtuber Avatar"]],
 ["Other Reactive Avatars",["public.commission.taxonomy.other-reactive-avatars","Other Reactive Avatars"]],
 ["VRoid Model Asset",["public.commission.taxonomy.vroid-model-asset","VRoid Model Asset"]],
 ["Other VRoid Models",["public.commission.taxonomy.other-vroid-models","Other VRoid Models"]],
 ["3D VTuber / VRChat Assets",["public.commission.taxonomy.3d-vtuber-vrchat-assets","3D VTuber / VRChat Assets"]],
 ["Other 3D Character Models",["public.commission.taxonomy.other-3d-character-models","Other 3D Character Models"]],
 ["Other 3D VTuber Model Add-ons",["public.commission.taxonomy.other-3d-vtuber-model-add-ons","Other 3D VTuber Model Add-ons"]],
 ["3D Object Models",["public.commission.taxonomy.3d-object-models","3D Object Models"]],
 ["Other 3D Models",["public.commission.taxonomy.other-3d-models","Other 3D Models"]],
 ["Other VTuber Stream Assets",["public.commission.taxonomy.other-vtuber-stream-assets","Other VTuber Stream Assets"]],
 ["Stream Widgets",["public.commission.taxonomy.stream-widgets","Stream Widgets"]],
 ["Stream Avatar Sprites",["public.commission.taxonomy.stream-avatar-sprites","Stream Avatar Sprites"]],
 ["Other Stream Assets",["public.commission.taxonomy.other-stream-assets","Other Stream Assets"]],
 ["Stream Deck Icons",["public.commission.taxonomy.stream-deck-icons","Stream Deck Icons"]],
 ["Patterns",["public.commission.taxonomy.patterns","Patterns"]],
 ["Profile Setup",["public.commission.taxonomy.profile-setup","Profile Setup"]],
 ["Other Branding",["public.commission.taxonomy.other-branding","Other Branding"]],
 ["Slideshow Presentation",["public.commission.taxonomy.slideshow-presentation","Slideshow Presentation"]],
 ["Other Templates",["public.commission.taxonomy.other-templates","Other Templates"]],
 ["Other Graphic Design",["public.commission.taxonomy.other-graphic-design","Other Graphic Design"]],
 ["Tournament Graphics",["public.commission.taxonomy.tournament-graphics","Tournament Graphics"]],
 ["VTuber Debut Graphics",["public.commission.taxonomy.vtuber-debut-graphics","VTuber Debut Graphics"]],
 ["Community Event Graphics",["public.commission.taxonomy.community-event-graphics","Community Event Graphics"]],
 ["Other Event Graphics",["public.commission.taxonomy.other-event-graphics","Other Event Graphics"]],
 ["Product Packaging / Labels",["public.commission.taxonomy.product-packaging-labels","Product Packaging / Labels"]],
 ["Book Cover",["public.commission.taxonomy.book-cover","Book Cover"]],
 ["Album Cover",["public.commission.taxonomy.album-cover","Album Cover"]],
 ["Other Packaging Design",["public.commission.taxonomy.other-packaging-design","Other Packaging Design"]],
 ["Emote Animation (animation-only)",["public.commission.taxonomy.emote-animation-animation-only","Emote Animation (animation-only)"]],
 ["Logo Animation (animation-only)",["public.commission.taxonomy.logo-animation-animation-only","Logo Animation (animation-only)"]],
 ["Other Image Animation (animation-only)",["public.commission.taxonomy.other-image-animation-animation-only","Other Image Animation (animation-only)"]],
 ["Original Animatics / Storyboards",["public.commission.taxonomy.original-animatics-storyboards","Original Animatics / Storyboards"]],
 ["Other Animation Creation",["public.commission.taxonomy.other-animation-creation","Other Animation Creation"]],
 ["Intro + Outro Videos",["public.commission.taxonomy.intro-outro-videos","Intro + Outro Videos"]],
 ["VTuber Model Showcase",["public.commission.taxonomy.vtuber-model-showcase","VTuber Model Showcase"]],
 ["Other Video Creation",["public.commission.taxonomy.other-video-creation","Other Video Creation"]],
 ["Visual Effects",["public.commission.taxonomy.visual-effects","Visual Effects"]],
 ["Other Video Editing",["public.commission.taxonomy.other-video-editing","Other Video Editing"]],
 ["Timing",["public.commission.taxonomy.timing","Timing"]],
 ["Mixing + Mastering",["public.commission.taxonomy.mixing-mastering","Mixing + Mastering"]],
 ["Other Audio Engineering",["public.commission.taxonomy.other-audio-engineering","Other Audio Engineering"]],
 ["Jingles + Intros",["public.commission.taxonomy.jingles-intros","Jingles + Intros"]],
 ["Harmony Guides",["public.commission.taxonomy.harmony-guides","Harmony Guides"]],
 ["Other Music Creation",["public.commission.taxonomy.other-music-creation","Other Music Creation"]],
 ["Vocals",["public.commission.taxonomy.vocals","Vocals"]],
 ["Other Voice Work",["public.commission.taxonomy.other-voice-work","Other Voice Work"]],
 ["Sound Alerts + Effects",["public.commission.taxonomy.sound-alerts-effects","Sound Alerts + Effects"]],
 ["Other Creative Writing",["public.commission.taxonomy.other-creative-writing","Other Creative Writing"]],
 ["Other Writing",["public.commission.taxonomy.other-writing","Other Writing"]],
 ["Cosplay + Fashion",["public.commission.taxonomy.cosplay-fashion","Cosplay + Fashion"]],
 ["Stickers",["public.commission.taxonomy.stickers","Stickers"]],
 ["Mousepads",["public.commission.taxonomy.mousepads","Mousepads"]],
 ["Dakimakura",["public.commission.taxonomy.dakimakura","Dakimakura"]],
 ["Other Small Batch Productions",["public.commission.taxonomy.other-small-batch-productions","Other Small Batch Productions"]],
 ["Sculptures",["public.commission.taxonomy.sculptures","Sculptures"]],
 ["Photography",["public.commission.taxonomy.photography","Photography"]],
 ["Crafts",["public.commission.taxonomy.crafts","Crafts"]],
 ["Other Traditional Arts + Crafts",["public.commission.taxonomy.other-traditional-arts-crafts","Other Traditional Arts + Crafts"]],
 ["Merchandise Advice",["public.commission.taxonomy.merchandise-advice","Merchandise Advice"]],
 ["3D Modelling Advice",["public.commission.taxonomy.3d-modelling-advice","3D Modelling Advice"]],
 ["Graphic Design Advice",["public.commission.taxonomy.graphic-design-advice","Graphic Design Advice"]],
 ["Frame-by-frame Animation Advice",["public.commission.taxonomy.frame-by-frame-animation-advice","Frame-by-frame Animation Advice"]],
 ["Rigging Advice",["public.commission.taxonomy.rigging-advice","Rigging Advice"]],
 ["3D Animation Advice",["public.commission.taxonomy.3d-animation-advice","3D Animation Advice"]],
 ["Motion Graphics Advice",["public.commission.taxonomy.motion-graphics-advice","Motion Graphics Advice"]],
 ["Video Editing Advice",["public.commission.taxonomy.video-editing-advice","Video Editing Advice"]],
 ["Audio Engineering Advice",["public.commission.taxonomy.audio-engineering-advice","Audio Engineering Advice"]],
 ["Voice Work Advice",["public.commission.taxonomy.voice-work-advice","Voice Work Advice"]],
 ["Traditional Arts Advice",["public.commission.taxonomy.traditional-arts-advice","Traditional Arts Advice"]],
 ["Writing + Translation Advice",["public.commission.taxonomy.writing-translation-advice","Writing + Translation Advice"]],
 ["Game Modification Advice",["public.commission.taxonomy.game-modification-advice","Game Modification Advice"]],
 ["UI / UX Advice",["public.commission.taxonomy.ui-ux-advice","UI / UX Advice"]],
 ["Coding Advice",["public.commission.taxonomy.coding-advice","Coding Advice"]],
 ["Stardew Valley Mods",["public.commission.taxonomy.stardew-valley-mods","Stardew Valley Mods"]],
 ["Other Coding",["public.commission.taxonomy.other-coding","Other Coding"]],
 ["Other Bots",["public.commission.taxonomy.other-bots","Other Bots"]],
 ["Other UI / UX",["public.commission.taxonomy.other-ui-ux","Other UI / UX"]],
]);
const fixed:Record<string,string>={
 "heading": "Commission human artists+",
 "category": "Category",
 "licenses": "Licenses",
 "filter": "Filter",
 "artist": "Artist+ details",
 "sale": "On sale",
 "sort": "Sort by:",
 "loading": "Loading...",
 "nomatch": "No results found",
 "licenseTitle": "Licensing of commissions",
 "personal": "Personal",
 "commercialContent": "Commercial: Content",
 "commercialMerchandising": "Commercial: Merchandising",
 "clear": "Clear",
 "save": "Save",
 "reset": "Reset",
 "apply": "Apply",
 "availability": "Availability",
 "open": "Open",
 "waitlist": "Waitlist",
 "serviceType": "Service Type",
 "custom": "Custom",
 "scratch": "Made from scratch",
 "ych": "Personalized (YCH)",
 "template": "Made from template",
 "style": "Communication Style",
 "communication": "Open communication",
 "wip": "WIP updates + revisions available",
 "surprise": "Surprise me",
 "noWip": "No WIP updates + mistake fixes only",
 "request": "Request process",
 "proposal": "Custom proposal",
 "afterProposal": "Commit after proposal",
 "instant": "Instant order",
 "atRequest": "Commit at request",
 "sensitive": "Sensitive Content",
 "revealing": "Revealing clothes",
 "nonSexual": "Non-sexual",
 "artistic": "Artistic nudity",
 "suggestive": "Sexually suggestive (18+)",
 "nudity": "Sexual nudity (18+)",
 "gore": "Gore / heavy violence (18+)",
 "blood": "Blood",
 "other": "Other",
 "none": "None",
 "what": "What do these mean?",
 "verification": "Verification",
 "verified": "VGen Verified",
 "community": "Community",
 "payment": "Payment Methods",
 "noPaypal": "Credit cards / Apple Pay / Google Pay (not PayPal)",
 "account": "Account Type",
 "individual": "Individual",
 "studio": "Studio",
 "broker": "Broker",
 "rating": "Artist Rating",
 "five": "5 stars",
 "four": "4+ stars",
 "three": "3+ stars"
};
const cls=(name:string)=>'[class*="'+name+'"]';
const label=(selector:string,key:string,layout:Slot['layout']='field'):Slot=>({
 selector,messageId:'public.commission.'+key,expected:fixed[key],layout,
});
const labels=(selector:string,keys:string[],layout?:Slot['layout'])=>keys.map(key=>label(selector,key,layout));
const attrLabels=(selector:string,name:string,keys:string[])=>labels(selector,keys).map(slot=>({...slot,attributes:[name]}));
const rootFilters=cls('ServiceGrid__GridHeader');
const mainActions='button .text,button .menuController .text,[role=button] .text';
const sortSlots='.sortAndMobileFilterContainer :is(p.title,.prefix,.label,.text,span),'+cls('ServiceGrid__SortContainer')+' :is(p,span,label)';
const groupText=':is(p,span,label,button .text,a):not(:has(input))';
const withinNativeGroup=(prefix:string)=>'[id^="'+prefix+'"] '+groupText;
const serviceOptions='service-options-filter-menu-';
const artistOptions='artist-details-filter-menu-';
const homeShell=cls('pages__Container-vg__sc-a41c5ca2-2');
const commissionShell='.topContentContainer:has(> '+cls('CatalogueSelector__Container')+')';
const checklist=cls('ChecklistPicker__MenuScreen');
const grid=cls('ServiceGrid__GridContainer');

export const publicCatalogueAdapters:Adapter[]=[
 {
  id:'home-catalogue-strip',
  roots:homeShell+' '+cls('CatalogueSelectorOld__Container')+','+commissionShell+' '+cls('CatalogueSelector__Container'),
  source:'Shared public catalogue item labels observed on homepage and /commission; taxonomy is identified by native href and exact source label.',
  slots:[
   {selector:'a[class*="CatalogueItemDisplay__StyledLink"] :is(.orbText,.badgeWithOrb > p,.boxText)',state:'public-catalogue-title',layout:'navigation'},
   {selector:'a[class*="CatalogueItemDisplay__StyledLink"] img.boxIcon[alt]',state:'public-catalogue-icon',layout:'plain',attributes:['alt']},
  ],
 },{
  id:'public-catalogue-hover',roots:cls('CatalogueMenu__Container'),
  source:'Homepage and commission live hover use CatalogueMenu; only links to fixed VGen taxonomy are localized.',
  slots:[
   {selector:'.categoryOptions a,.categoryOptions a > :is(p,span),.categoryOptions a .centerContent > .text',state:'public-catalogue-category',layout:'navigation'},
   {selector:cls('CatalogueSections__StyledAnchor')+','+cls('CatalogueSections__StyledAnchor')+' > :is(p,span),'+cls('CatalogueSections__StyledAnchor')+' :is(p,span,strong,b):not([data-nya-i18n])',state:'public-catalogue-all',layout:'action'},
  ],
 },{
  id:'public-commission-heading',roots:commissionShell,
  source:'Native commission discovery page hero and catalogue selector.',
  slots:[label(':scope > .headingControls > h1','heading','heading')],
 },{
  id:'public-commission-controls',roots:rootFilters,
  source:'Native ServiceGrid filter controls and responsive sort slots.',
  slots:[
   ...labels(mainActions,['category','licenses','filter','artist','sale'],'action'),
   label(sortSlots,'sort','navigation'),
   ...(['Trending','For You','Random','Latest'] as const).map(expected=>({selector:sortSlots,messageId:'home.'+(expected==='For You'?'ForYou':expected),expected,layout:'navigation' as const})),
  ],
 },{
  id:'public-commission-sort-options',
  roots:'body:has(.topContentContainer > '+cls('CatalogueSelector__Container')+') [data-floating-ui-portal] [role=dialog]'+cls('SortDropdown__FloatingContainer'),
  source:'Live /commission sort uses a Floating UI portal and native OptionText slots.',
  slots:(['Trending','For You','Random','Latest'] as const).map(expected=>({selector:':scope > '+cls('SortDropdown__OptionText'),messageId:'home.'+(expected==='For You'?'ForYou':expected),expected,layout:'menu' as const})),
 },{
  id:'public-commission-category-filter',
  roots:cls('SearchCategoriesDropdown__FloatingContainer')+','+cls('SearchCategoriesDropdown__DropdownContentContainer')+':not('+cls('SearchCategoriesDropdown__FloatingContainer')+' *)',
  source:'Native reusable Categories menu, real expandable taxonomy labels and optional footer; fixed strings only.',
  slots:[
   {selector:cls('SearchCategoriesDropdown__DropdownDescriptionText'),state:'public-catalogue-filter',layout:'description'},
   {selector:'.accordionSectionHeader .title > :is(p,span),'+cls('SearchCategoriesAccordionFilter__CheckboxContainer')+' .label > :is(p,span)',state:'public-catalogue-filter',layout:'field'},
   ...labels(cls('SearchCategoriesDropdown__DropdownFooter')+' button .text',['clear','save'],'action'),
  ],
 },{
  id:'public-commission-header-search',
  roots:'body:has(.topContentContainer > '+cls('CatalogueSelector__Container')+') .headerContent '+cls('SearchBar__Container'),
  source:'VGen public commission header search field, shared native SearchBar.',
  slots:[{selector:'input.searchBar[placeholder]',messageId:'home.nav.search',expected:'Search',layout:'plain',attributes:['placeholder']}],
 },{
  id:'public-commission-loading',roots:grid,
  source:'Native ServiceGrid loading and empty states, never product or artist content.',
  slots:labels(':scope > :is(p,span),.infinite-scroll-component__outerdiv p:not([class*="ServiceGridCard"]),.infinite-scroll-component__outerdiv span:not([class*="ServiceGridCard"])',['loading','nomatch'],'plain'),
  exclude:cls('ServiceGridCard__GridCard'),
 },{
  id:'public-commission-licenses',roots:checklist,
  signature:{selector:'.menuLabel',expected:fixed.licenseTitle},
  source:'Shared native checklist portal restricted by licensing heading.',
  slots:[
   label('.menuLabel','licenseTitle','heading'),
   ...labels('.menuCheckboxLabel,.menuCheckboxLabel > :is(p,span)',['personal','commercialContent','commercialMerchandising']),
   ...attrLabels('input[aria-label]','aria-label',['personal','commercialContent','commercialMerchandising']),
   ...labels('button,button .text',['clear','save'],'action'),
  ],
 },{
  id:'public-commission-service-filters',
  roots:'.ReactModal__Content:has([id^="'+serviceOptions+'"]),[role=dialog]:not(.ReactModal__Content):has([id^="'+serviceOptions+'"])',
  source:'Native service grid Filter modal; groups have fixed IDs and fixed option descriptions.',
  slots:[
   label('[class*="ModalHeader"] :is(p,span),.modalTitle','filter','modal-title'),
   ...labels('button,button .text',['reset','apply'],'action'),
   ...labels(withinNativeGroup(serviceOptions),['availability','open','waitlist','serviceType','custom','scratch','ych','template','style','communication','wip','surprise','noWip','request','proposal','afterProposal','instant','atRequest','sensitive','revealing','nonSexual','artistic','suggestive','nudity','gore','blood','other','none','what']),
   ...attrLabels('[id^="'+serviceOptions+'"] input[aria-label]','aria-label',['suggestive','nudity','gore','blood','other','none']),
  ],
 },{
  id:'public-commission-artist-filters',
  roots:'.ReactModal__Content:has([id^="'+artistOptions+'"]),[role=dialog]:not(.ReactModal__Content):has([id^="'+artistOptions+'"])',
  source:'Native Artist+ Details modal; group IDs exclude artist-authored content.',
  slots:[
   label('[class*="ModalHeader"] :is(p,span),.modalTitle','artist','modal-title'),
   ...labels('button,button .text',['reset','apply'],'action'),
   ...labels(withinNativeGroup(artistOptions),['verification','verified','community','payment','noPaypal','account','individual','studio','broker','rating']),
   ...attrLabels('[id^="'+artistOptions+'"] input[aria-label]','aria-label',['verified','community','noPaypal','individual','studio','broker','five','four','three']),
  ],
 },
];

export function resolvePublicCatalogue(state:string, element:Pick<Element,'closest'>, original:string, translate:(id:string)=>string|null):MessageDescriptor|null{
 const href=element.closest('a[href]')?.getAttribute('href')||'';
 const text=original.trim();
 if(state==='public-catalogue-filter'){const entry=categoryFilterTaxonomy.get(text);return entry?{messageId:entry[0],expected:entry[1]}:null;}
 if(state==='public-catalogue-category'){
  const entry=Object.hasOwn(categories,href)?categories[href]:undefined;
  return entry&&text===entry[1]?{messageId:entry[0],expected:entry[1]}:null;
 }
 const slug=/^\/(?:shop\/)?catalogue\/([a-z0-9-]+)$/.exec(href)?.[1];
 const entry=slug&&Object.hasOwn(catalogue,slug)?catalogue[slug]:undefined;
 if(!entry)return null;
 const [id,expected]=entry;
 if(state==='public-catalogue-title')return text===expected?{messageId:id,expected}:null;
 const isLink=state==='public-catalogue-all';
 const isIcon=state==='public-catalogue-icon';
 if(!isLink&&!isIcon)return null;
 // React uses two adjacent text nodes in the live catalogue CTA.
 if(isLink&&text==='See all')return {messageId:'clientReviews.all',expected:'See all'};
 if(isLink&&text===expected)return {messageId:id,expected};
 const template=isLink?'See all '+expected:expected+' icon';
 return text===template?{messageId:isLink?'public.catalogue.seeAll':'public.catalogue.categoryIcon',values:{category:translate(id)||expected},expected:template}:null;
}

// Isolate the new row to homepage digital product cards with a native sale count.
// On cards without a sale count (or outside the homepage), the listing stays native.
export const homeSoldCountCSS=`
 ${homeShell} [class*="pages__ShopCommTab"] a[class*="ProductListing__Container"] .productPrice:has(> .salesCountAndReviews > .salesCount){flex-flow:row wrap;row-gap:.18em}
 ${homeShell} [class*="pages__ShopCommTab"] a[class*="ProductListing__Container"] .productPrice > .salesCountAndReviews:has(> .salesCount){flex:0 0 100%;min-inline-size:0;justify-content:flex-start}
`;
