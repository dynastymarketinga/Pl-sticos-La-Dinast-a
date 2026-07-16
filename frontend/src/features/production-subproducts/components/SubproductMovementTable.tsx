import { BolsonMovement } from "@/features/production-subproducts/api"

type Props = {
  movements: BolsonMovement[]
}

export function SubproductMovementTable({ movements }: Props) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="min-w-full text-sm">
        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
          <tr>
            <th className="px-4 py-3">Fecha</th>
            <th className="px-4 py-3">Orden</th>
            <th className="px-4 py-3">Medida</th>
            <th className="px-4 py-3">Tipo</th>
            <th className="px-4 py-3 text-right">Cantidad</th>
            <th className="px-4 py-3">Referencia / Notas</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {movements.map((m) => (
            <tr key={`${m.type}-${m.id}`} className="bg-white">
              <td className="px-4 py-3 text-slate-600">
                {new Date(m.created_at).toLocaleString("es-VE")}
              </td>
              <td className="px-4 py-3 font-medium text-violet-700">
                {m.work_order_id ? `OP-${m.work_order_id}` : "Manual"}
              </td>
              <td className="px-4 py-3 text-slate-700 font-medium">
                {m.measure || "—"}
              </td>
              <td className="px-4 py-3 font-medium">
                <span className={m.type === 'ENTRADA' ? "text-emerald-600" : "text-rose-600"}>
                  {m.type}
                </span>
              </td>
              <td className="px-4 py-3 text-right tabular-nums font-semibold">
                {/* 🔥 AQUÍ MATAMOS LOS .000 USANDO Math.round() */}
                {Math.round(Number(m.kg)).toString()}
              </td>
              <td className="px-4 py-3 text-slate-500 text-sm">
                {m.notes || "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}