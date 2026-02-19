export class IntrinsicException extends Error {
  constructor(message: string) {
    super(message);
    this.name = "IntrinsicException";
  }

  static isIntrinsicException(e: unknown) {
    return e instanceof IntrinsicException;
  }
}
