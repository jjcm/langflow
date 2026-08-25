import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { JsonEditor as VanillaJsonEditor } from "vanilla-jsoneditor";
import useAlertStore from "@/stores/alertStore";
import IconComponent from "../../components/common/genericIconComponent";
import BaseModal from "../baseModal";

// vanilla-jsoneditor (plus its codemirror/parse5 dependencies) is ~1MB of
// minified JS only needed once this modal opens, so it is loaded on demand
// instead of shipping in the boot bundle.
const JsonEditor = lazy(() => import("../../components/core/jsonEditor"));

export default function DictAreaModal({
  children,
  onChange,
  value,
  disabled = false,
}: {
  children: JSX.Element;
  onChange?: (value: Object) => void;
  value: Object;
  disabled?: boolean;
}): JSX.Element {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const setErrorData = useAlertStore((state) => state.setErrorData);
  ("");
  const jsonEditorRef = useRef<VanillaJsonEditor | null>(null);

  useEffect(() => {
    if (jsonEditorRef.current) {
      jsonEditorRef.current.set({ json: value || {} });
    }
  }, [value, open]);

  const handleSubmit = () => {
    if (onChange) {
      try {
        const componentValue = jsonEditorRef.current?.get() ?? { json: {} };
        const jsonValue =
          "json" in componentValue
            ? JSON.parse(JSON.stringify(componentValue.json))
            : JSON.parse(componentValue.text!);

        onChange(jsonValue);
        setOpen(false);
      } catch (error) {
        console.error("Error getting JSON:", error);
        setErrorData({
          title: t("errors.errorGettingDictionary"),
          list: [t("errors.checkDictionaryFormat")],
        });
      }
    }
  };

  const handleChangeType = (type: "array" | "object") => {
    jsonEditorRef?.current?.set(typeChanged(type));
  };

  const typeChanged = (type: "array" | "object") => {
    if (type === "array") {
      if (value && Object.keys(value).length > 0) {
        return { json: [value] };
      }
      return { json: [] };
    }
    if (value && Array.isArray(value) && value.length > 0) {
      return { json: value[0] };
    }
    return { json: {} };
  };

  const IteractiveReader = () => {
    return (
      <span>
        Customize your dictionary, adding or editing key-value pairs as needed.
        Supports adding new{" "}
        <span
          onClick={() => handleChangeType("object")}
          className="cursor-pointer underline"
        >
          objects &#123; &#125;
        </span>{" "}
        or{" "}
        <span
          onClick={() => handleChangeType("array")}
          className="cursor-pointer underline"
        >
          arrays [].
        </span>
      </span>
    );
  };

  const renderHeader = () => (
    <BaseModal.Header description={onChange ? IteractiveReader() : null}>
      <span className="pr-2">
        {onChange ? t("dictAreaModal.editTitle") : t("dictAreaModal.viewTitle")}
      </span>
      <IconComponent
        name="BookMarked"
        className="h-6 w-6 pl-1 text-primary"
        aria-hidden="true"
      />
    </BaseModal.Header>
  );

  const renderContent = () => (
    <BaseModal.Content overflowHidden>
      <div className="flex h-[500px] w-full flex-col transition-all">
        <Suspense fallback={null}>
          <JsonEditor
            data={{ json: value }}
            jsonRef={jsonEditorRef}
            readOnly={!onChange}
            height="500px"
            width="100%"
            className="h-full w-full overflow-auto"
          />
        </Suspense>
      </div>
    </BaseModal.Content>
  );

  return (
    <BaseModal
      size="medium-h-full"
      open={open}
      disable={disabled}
      setOpen={setOpen}
      className="h-auto min-h-[500px] overflow-visible"
      onSubmit={onChange ? handleSubmit : undefined}
    >
      <BaseModal.Trigger className="h-full" asChild>
        {children}
      </BaseModal.Trigger>
      {renderHeader()}
      {renderContent()}
      <BaseModal.Footer
        submit={onChange ? { label: t("dictAreaModal.saveButton") } : undefined}
      />
    </BaseModal>
  );
}
