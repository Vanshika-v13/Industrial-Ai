const REDIS_URL = process.env.REDIS_URL;

export default {
  url: REDIS_URL,
  getClient: () => null,
  isAvailable: () => Boolean(REDIS_URL),
};
