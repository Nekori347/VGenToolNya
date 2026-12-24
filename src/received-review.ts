// Native ReviewScreen renders the incoming side with "reversed" for both roles.
// Never match an outgoing review, a private order memo, or an editable draft.
export const review=':is([class*="ReviewScreen__Container"],[class*="ReviewScreen__BoundingContainer"],.vg__sc-95584d9d-0,.vg__sc-95584d9d-1)';
export const receivedNote=review+' .finishedReviewBlock.privateNote.reversed .reviewWithResponseBlock > .reviewBlock > pre.privateNoteText';
export const receivedReview=review+' .finishedReviewBlock.reversed:not(.privateNote) .reviewBlock > pre.reviewText';
