// Shape of errors caught in client code (axios errors and plain Error objects).
// Use this in catch blocks instead of `any`.
export type ApiErrorLike = {
  message?: string;
  response?: {
    data?: {
      message?: string;
    };
  };
};
