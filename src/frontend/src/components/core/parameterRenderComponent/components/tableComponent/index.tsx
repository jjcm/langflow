import type { AgGridReact } from "ag-grid-react";
import { forwardRef, lazy, Suspense } from "react";
import type { TableComponentProps } from "./table-component-impl";

// ag-grid-community is ~900KB of minified JS that no boot-critical surface
// renders, so the real table implementation (and the ag-grid CSS it imports)
// lives in an async chunk loaded the first time a table is actually shown.
const TableComponentImpl = lazy(() => import("./table-component-impl"));

export type { TableComponentProps } from "./table-component-impl";

const TableComponent = forwardRef<AgGridReact, TableComponentProps>(
  (props, ref) => (
    <Suspense fallback={null}>
      <TableComponentImpl {...props} ref={ref} />
    </Suspense>
  ),
);

TableComponent.displayName = "TableComponent";

export default TableComponent;
