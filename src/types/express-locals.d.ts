import type { AppServices } from "../composition/create-services.js";

declare global {
  namespace Express {
    interface Locals {
      services: AppServices;
    }
  }
}

export {};
