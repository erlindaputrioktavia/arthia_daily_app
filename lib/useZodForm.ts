import { useForm, type Resolver, type UseFormProps } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";

/**
 * useForm dengan resolver zod yang mendukung skema transform
 * (mis. field "Rp 1.000.000" berubah jadi angka saat submit).
 * State form memakai tipe INPUT skema, submit menerima tipe OUTPUT.
 */
export function useZodForm<S extends z.ZodTypeAny>(
  schema: S,
  props?: Omit<UseFormProps<z.input<S>>, "resolver">
) {
  return useForm<z.input<S>>({
    ...props,
    resolver: zodResolver(schema) as unknown as Resolver<z.input<S>>,
  });
}
