import { Check, RotateCcw, Settings2, Sparkles, X } from 'lucide-react'
import { useState } from 'react'
import { useDemo } from '../context/demoState'
import { PRESET_LIST } from '../data/presets'
import type { PresetId } from '../types'
import { TREATMENT_ICONS } from './TreatmentIcon'

export function ConfigPanel() {
  const {
    config,
    preset,
    adminMode,
    updateConfig,
    selectPreset,
    restorePresetDefaults,
    resetDemoData,
  } = useDemo()
  const [open, setOpen] = useState(false)
  const [dataReset, setDataReset] = useState(false)

  const handlePresetChange = (presetId: PresetId) => {
    selectPreset(presetId)
  }

  const handleResetData = () => {
    resetDemoData()
    setDataReset(true)
    window.setTimeout(() => setDataReset(false), 2500)
  }

  return (
    <>
      {adminMode && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-2 rounded-full border border-white/10 bg-slate-900/90 px-3.5 py-2 text-[11px] font-medium text-slate-100 shadow-lg backdrop-blur transition hover:bg-slate-800"
        >
          <Settings2 className="h-3.5 w-3.5 text-clinical-300" />
          Configurar Demo - Koda Systems
        </button>
      )}

      {adminMode && open && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
          />
          <aside className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 p-6">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-clinical-600">
                  <Sparkles className="h-3.5 w-3.5" />
                  Koda Systems
                </p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">Configurar Demo</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Personalizá el consultorio en vivo para cada presentación comercial.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Cerrar configurador"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-7 overflow-y-auto p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Rubro / Preset
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Al cambiar el rubro se actualizan tratamientos, profesionales y textos.
                </p>
                <div className="mt-3 space-y-2">
                  {PRESET_LIST.map((item) => {
                    const Icon = TREATMENT_ICONS[item.treatments[0].icon]
                    const active = config.presetId === item.id
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handlePresetChange(item.id)}
                        className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left transition ${
                          active
                            ? 'border-clinical-600 bg-clinical-50/80 ring-1 ring-clinical-600'
                            : 'border-slate-200 bg-white hover:border-clinical-300'
                        }`}
                      >
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                            active ? 'bg-clinical-700 text-white' : 'bg-slate-100 text-clinical-700'
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold text-slate-900">
                            {item.label}
                          </span>
                          <span className="block truncate text-xs text-slate-500">
                            {item.treatments.length} tratamientos · {item.professionals.length} profesionales
                          </span>
                        </span>
                        {active && <Check className="h-4 w-4 shrink-0 text-clinical-700" />}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Datos del centro
                </p>
                <div>
                  <label htmlFor="configName" className="block text-sm font-medium text-slate-700">
                    Nombre del Centro
                  </label>
                  <input
                    id="configName"
                    type="text"
                    value={config.centerName}
                    onChange={(event) => updateConfig({ centerName: event.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-clinical-500 focus:ring-2 focus:ring-clinical-100"
                  />
                </div>
                <div>
                  <label htmlFor="configAddress" className="block text-sm font-medium text-slate-700">
                    Dirección
                  </label>
                  <input
                    id="configAddress"
                    type="text"
                    value={config.address}
                    onChange={(event) => updateConfig({ address: event.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-clinical-500 focus:ring-2 focus:ring-clinical-100"
                  />
                </div>
                <div>
                  <label htmlFor="configWhatsapp" className="block text-sm font-medium text-slate-700">
                    WhatsApp (con código de país)
                  </label>
                  <input
                    id="configWhatsapp"
                    type="tel"
                    value={config.whatsapp}
                    onChange={(event) => updateConfig({ whatsapp: event.target.value })}
                    placeholder="5491123456789"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-clinical-500 focus:ring-2 focus:ring-clinical-100"
                  />
                  <p className="mt-1 text-xs text-slate-400">
                    Ejemplo: 5491123456789 (sin espacios ni guiones).
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-clinical-50 px-3.5 py-2.5 text-xs font-medium text-clinical-800">
                <Check className="h-4 w-4 shrink-0" />
                Cambios guardados automáticamente en este navegador
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={restorePresetDefaults}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-clinical-300 hover:text-clinical-800"
                >
                  <RotateCcw className="h-4 w-4" />
                  Restaurar datos de {preset.shortLabel}
                </button>
                <button
                  type="button"
                  onClick={handleResetData}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-clinical-300 hover:text-clinical-800"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reiniciar turnos de demostración
                </button>
                {dataReset && (
                  <p className="text-center text-xs font-medium text-clinical-700">
                    Turnos y bloqueos restablecidos.
                  </p>
                )}
              </div>
            </div>

            <div className="border-t border-slate-100 bg-slate-50/70 px-6 py-4 text-xs text-slate-500">
              ¿Querés una solución a medida?{' '}
              <a
                href="https://kodasystems.com.ar"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-clinical-700 hover:underline"
              >
                kodasystems.com.ar
              </a>
            </div>
          </aside>
        </div>
      )}
    </>
  )
}
