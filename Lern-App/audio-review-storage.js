const audioReviewStorage = (() => {
  const key = 'lernlabor-audio-reviews-v1';

  function open(storage, request) {
    let reviews = {};
    let pendingSync = Promise.resolve();

    function read() {
      const stored = audioReviews.readLocal(JSON.parse(storage().getItem(key) || '{}'));
      reviews = audioReviews.merge(stored, Object.values(reviews));
      return stored;
    }

    function accept(records, {fromServer = false} = {}) {
      try { read(); } catch {}
      // Put the persisted server result first so exact timestamp ties match the server.
      reviews = fromServer
        ? audioReviews.merge(audioReviews.merge({}, records), Object.values(reviews))
        : audioReviews.merge(reviews, records);
      try {
        storage().setItem(key, JSON.stringify(reviews));
        return true;
      } catch {
        return false;
      }
    }

    function edit(clip, change) {
      try { read(); } catch {}
      const review = audioReviews.edit(reviews, clip, change);
      return {review, saved: review ? accept([review]) : false};
    }

    async function post(url, body) {
      const response = await request(url, {
        method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)
      });
      if (!response.ok) throw Error((await response.json()).error || 'Speichern fehlgeschlagen');
      return response.json();
    }

    function sync() {
      // Build each request from the latest local state, including changes made while an earlier request was in flight.
      const sync = pendingSync.catch(() => {}).then(async () => {
        try { read(); } catch {}
        const {reviews: remote} = await post('/api/reviews', {reviews: Object.values(reviews)});
        return accept(remote, {fromServer: true});
      });
      pendingSync = sync;
      return sync;
    }

    async function sendReview(review) {
      const {review: saved} = await post('/api/review', {file: review.file, review});
      if (saved) accept([saved], {fromServer: true});
      return saved || review;
    }

    return {
      read, accept, edit, sync, sendReview,
      current: clip => audioReviews.current(reviews, clip),
      records: () => Object.values(reviews).filter(review => review.status !== 'pending')
    };
  }

  return {open};
})();
