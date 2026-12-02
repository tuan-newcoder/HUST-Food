export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details: string[];

  constructor(
    statusCode: number,
    code: string,
    message: string,
    details: string[] = []
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;
