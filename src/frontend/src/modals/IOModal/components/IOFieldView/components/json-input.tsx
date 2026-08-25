import { lazy, Suspense, useEffect, useRef } from "react";
import type { JsonEditor as VanillaJsonEditor } from "vanilla-jsoneditor";
import type { IOJSONInputComponentType } from "@/types/components";

// vanilla-jsoneditor (plus its codemirror/parse5 dependencies) is ~1MB of
// minified JS only needed when a JSON field is actually rendered, so it is
// loaded on demand instead of shipping in the boot bundle.
const JsonEditor = lazy(() => import("@/components/core/jsonEditor"));
export default function IoJsonInput({
  value = [],
  onChange,
  left,
  output,
}: IOJSONInputComponentType): JSX.Element {
  const ref = useRef<any>(null);
  ref.current = value;

  const jsonEditorRef = useRef<VanillaJsonEditor | null>(null);

  useEffect(() => {
    if (jsonEditorRef.current) {
      jsonEditorRef.current.set({ json: value || {} });
    }
  }, [value]);

  return (
    <div className="h-400px w-full">
      <Suspense fallback={null}>
        <JsonEditor
          data={{ json: value }}
          jsonRef={jsonEditorRef}
          height="400px"
        />
      </Suspense>
    </div>
  );
}
