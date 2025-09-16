export const safeParseInt = (value) => {
  const num = Number(value);

  return Number.isInteger(num) ? num : null;
};
