// Shared by the learning app, the review editor, and the local review server.
const audioReviews = (() => {
  const reportNote = 'In LernLabor als fehlerhaft gemeldet.';
  const legacyDate = '1970-01-01T00:00:00.000Z';
  const isRecording = file => typeof file === 'string' && /^audio\/english\/[a-f0-9]{24}\.mp3$/.test(file);
  const timestamp = value => typeof value === 'string' ? Date.parse(value) : NaN;

  function valid(review) {
    return review && isRecording(review.file) && typeof review.text === 'string'
      && ['good', 'bad', 'pending'].includes(review.status) && typeof review.note === 'string'
      && Number.isFinite(timestamp(review.updatedAt))
      && (review.reported === undefined || (review.reported === true && review.status === 'bad'))
      && (review.noteUpdatedAt === undefined || (review.reported && Number.isFinite(timestamp(review.noteUpdatedAt))
        && timestamp(review.noteUpdatedAt) <= timestamp(review.updatedAt)));
  }

  function sameRecording(review, clip) {
    return review?.file === clip?.file && review?.text === clip?.text;
  }

  function current(reviews, clip) {
    const review = reviews[clip?.file];
    return review && sameRecording(review, clip) && review.status !== 'pending' ? review : null;
  }

  function resolve(existing, incoming) {
    if (!existing) return incoming;
    // Keep the incumbent at equal timestamps, unless it is only a learner report.
    const difference = timestamp(incoming.updatedAt) - timestamp(existing.updatedAt);
    const incomingWins = difference > 0 || (difference === 0 && existing.reported && !incoming.reported);
    const [winner, other] = incomingWins ? [incoming, existing] : [existing, incoming];
    if (!winner.reported || !sameRecording(winner, other) || !other.note || other.status === 'pending') return winner;
    const otherNoteTime = other.reported ? other.noteUpdatedAt : other.updatedAt;
    if (!otherNoteTime || (winner.noteUpdatedAt && timestamp(otherNoteTime) <= timestamp(winner.noteUpdatedAt))) return winner;
    return {...winner, note: other.note, noteUpdatedAt: otherNoteTime};
  }

  function merge(existing, incoming) {
    const merged = {...existing};
    for (const review of incoming) {
      if (!valid(review)) throw Error('Ungültige Bewertung.');
      merged[review.file] = resolve(merged[review.file], review);
    }
    return merged;
  }

  function readLocal(records) {
    if (!records || typeof records !== 'object' || Array.isArray(records)) throw Error('Ungültige lokale Bewertungen.');
    const reviews = Object.entries(records).flatMap(([file, review]) => {
      if (!review || review.file !== file) return [];
      const restored = {...review, note: review.note ?? '', updatedAt: review.updatedAt ?? legacyDate};
      return valid(restored) ? [restored] : [];
    });
    return merge({}, reviews);
  }

  function edit(reviews, clip, {status, note, report = false}, now = Date.now()) {
    const previous = current(reviews, clip);
    if (status === undefined && !previous) return null;
    const updatedAt = new Date(Math.max(now, (timestamp(reviews[clip.file]?.updatedAt) || 0) + 1)).toISOString();
    const review = {
      file: clip.file, text: clip.text, status: status ?? previous.status,
      note: status === 'pending' ? '' : note ?? (previous?.note || (report ? reportNote : '')),
      updatedAt
    };
    if (report) {
      review.reported = true;
      const noteUpdatedAt = previous?.reported ? previous.noteUpdatedAt : previous?.note && previous.updatedAt;
      if (noteUpdatedAt) review.noteUpdatedAt = noteUpdatedAt;
    }
    if (!valid(review)) throw Error('Ungültige Bewertung.');
    return review;
  }

  return {isRecording, valid, current, merge, readLocal, edit};
})();

if (typeof module !== 'undefined' && module.exports) module.exports = audioReviews;
