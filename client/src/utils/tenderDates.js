// datetime-local inputs have no timezone. Resolve them in the browser before
// sending them to a server that may run in a different timezone.
export const serializeTenderDates = (data) => {
  const payload = { ...data };

  for (const field of ['biddingStartDate', 'biddingEndDate']) {
    if (payload[field]) {
      payload[field] = new Date(payload[field]).toISOString();
    }
  }

  return payload;
};
