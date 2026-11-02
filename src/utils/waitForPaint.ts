const nextFrame = () =>
  new Promise<void>((resolve) => {
    requestAnimationFrame(() => resolve());
  });

export const waitForPaint = async () => {
  await nextFrame();
  await nextFrame();
};
