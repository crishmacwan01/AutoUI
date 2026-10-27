import { GlassAuthForm } from "@/components/ui/GlassAuthForm";
import { SaaSSidebar } from "@/components/ui/SaaSSidebar";
import { ShufflePinnedList } from "@/components/ui/ShufflePinnedList";
import { COMPONENTS_META } from "./componentsMeta";

const componentMap: Record<string, React.ComponentType<any>> = {
  "glass-auth-form": GlassAuthForm,
  "saas-sidebar": SaaSSidebar,
  "shuffle-pinned-list": ShufflePinnedList
};

export const COMPONENTS_DATA = COMPONENTS_META.map(meta => ({
  ...meta,
  component: componentMap[meta.id]
}));
