import { createContext, FC, ReactNode, useContext } from 'react';

export enum Status {
  error = 'error',
  loading = 'loading',
  success = 'success',
}

const RenderComponentContext = createContext({
  status: Status.success,
  isWithInRenderComponent: false,
});

const useRenderComponentContext = () => {
  const context = useContext(RenderComponentContext);
  if (!context.isWithInRenderComponent) {
    throw new Error('Child components of Card cannot be rendered outside the Card component!');
  }

  return context;
};

interface RenderComponentProps {
  status: Status;
  children?: ReactNode;
}

interface CompoundComponentProps {
  Error: FC<{ children?: ReactNode }>;
  Loading: FC<{ children?: ReactNode }>;
  Content: FC<{ children?: ReactNode }>;
}

const RenderComponent: FC<RenderComponentProps> & CompoundComponentProps = ({
  children,
  status = Status.success,
}) => (
  <RenderComponentContext.Provider
    value={{
      status,
      isWithInRenderComponent: true,
    }}
  >
    {children}
  </RenderComponentContext.Provider>
);

const ContentsScreen: FC<{ children?: ReactNode }> = ({ children }) => {
  const { status } = useRenderComponentContext();

  if (status !== Status.success) {
    return null;
  }

  return <>{children}</>;
};

const ErrorScreen: FC<{ children?: ReactNode }> = ({ children }) => {
  const { status } = useRenderComponentContext();

  if (status !== Status.error) {
    return null;
  }

  return <>{children}</>;
};

const LoadingScreen: FC<{ children?: ReactNode }> = ({ children }) => {
  const { status } = useRenderComponentContext();

  if (status !== Status.loading) {
    return null;
  }

  return <>{children}</>;
};

RenderComponent.Content = ContentsScreen;
RenderComponent.Error = ErrorScreen;
RenderComponent.Loading = LoadingScreen;

export default RenderComponent;
