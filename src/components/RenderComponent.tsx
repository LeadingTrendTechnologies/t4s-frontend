import { createContext, FC, useContext } from 'react';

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
}

interface CompoundComponentProps {
  Error: FC;
  Loading: FC;
  Content: FC;
}

const RenderComponent: FC<RenderComponentProps> & CompoundComponentProps = ({
  children,
  status = Status.success,
}) => {
  return (
    <RenderComponentContext.Provider
      value={{
        status,
        isWithInRenderComponent: true,
      }}
    >
      {children}
    </RenderComponentContext.Provider>
  );
};

const ContentsScreen: FC = ({ children }) => {
  const { status } = useRenderComponentContext();

  if (status !== Status.success) {
    return null;
  }

  return <>{children}</>;
};

const ErrorScreen: FC = ({ children }) => {
  const { status } = useRenderComponentContext();

  if (status !== Status.error) {
    return null;
  }

  return <>{children}</>;
};

const LoadingScreen: FC = ({ children }) => {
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
