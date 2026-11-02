export const loadShoppingContainer = () =>
  import('./components/ShoppingContainer').then((module) => ({
    default: module.ShoppingContainer,
  }));

export const prefetchShoppingContainer = () => {
  void loadShoppingContainer();
};
