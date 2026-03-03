type AppErrorType = {
  message: string;
  statusCode?: number;
};

class AppError {
  statusCode: number;
  message: string;
  constructor({ message, statusCode = 400 }: AppErrorType) {
    this.statusCode = statusCode;
    this.message = message;
  }
}

export { AppError };
