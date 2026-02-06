# @jeremie/shared

Shared types (Zod schemas) and utilities for the j12zdotcom monorepo.

## Usage

```typescript
// Import types
import { ApiResponse, Pagination, Timestamps } from "@jeremie/shared/types";

// Import utils
import { createSuccessResponse, isDev } from "@jeremie/shared/utils";

// Or import everything
import { ApiResponse, createSuccessResponse } from "@jeremie/shared";
```

## Exports

### Types (`@jeremie/shared/types`)

- `ApiResponseSchema` - Zod schema for API responses
- `ApiResponse<T>` - TypeScript type for API responses
- `PaginationSchema` - Zod schema for pagination
- `Pagination` - TypeScript type for pagination
- `TimestampsSchema` - Zod schema for timestamps
- `Timestamps` - TypeScript type for timestamps

### Utils (`@jeremie/shared/utils`)

- `formatDate(date?)` - Format date to ISO string
- `createSuccessResponse<T>(data)` - Create success API response
- `createErrorResponse(message, code?)` - Create error API response
- `sleep(ms)` - Async sleep utility
- `isDev()` - Check if running in development
- `isProd()` - Check if running in production

## Development

```bash
# Type check
pnpm build

# Watch mode
pnpm dev
```
