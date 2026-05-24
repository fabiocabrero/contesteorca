export function getOfflineQueue() {

  return JSON.parse(
    localStorage.getItem(
      "offlineQueue"
    ) || "[]"
  );
}

export function saveOfflineAction(
  action
) {

  const queue =
    getOfflineQueue();

  queue.push({
    ...action,
    createdAt:
      Date.now()
  });

  localStorage.setItem(
    "offlineQueue",
    JSON.stringify(queue)
  );
}

export function clearOfflineQueue() {

  localStorage.removeItem(
    "offlineQueue"
  );
}

export function removeOfflineItem(
  index
) {

  const queue =
    getOfflineQueue();

  queue.splice(index, 1);

  localStorage.setItem(
    "offlineQueue",
    JSON.stringify(queue)
  );
}