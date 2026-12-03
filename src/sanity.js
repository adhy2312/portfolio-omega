const emptyBuilder = {
  width: () => emptyBuilder,
  height: () => emptyBuilder,
  fit: () => emptyBuilder,
  crop: () => emptyBuilder,
  quality: () => emptyBuilder,
  auto: () => emptyBuilder,
  url: () => '',
};

export const client = {
  fetch: async (query = '') => (/\[\s*0\s*\]\s*$/.test(String(query).trim()) ? null : []),
};

export const urlFor = () => emptyBuilder;
