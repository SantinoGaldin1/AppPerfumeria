import { es } from '../i18n/es.ts'
import { CONCENTRATIONS, FAMILIES, INTENSITIES } from '../lib/perfume.ts'
import type { Pending } from '../services/admin.ts'

type Props = {
  perfume: Pick<
    Pending,
    'marca' | 'nombre' | 'concentracion' | 'familias' | 'acordes' | 'intensidad'
  >
}

/** Los campos de un perfume que el administrador puede corregir. */
export function AdminPerfumeFields({ perfume }: Props) {
  return (
    <>
      <input
        className="input"
        name="marca"
        aria-label={es.perfume.brand}
        defaultValue={perfume.marca}
        maxLength={80}
      />
      <input
        className="input"
        name="nombre"
        aria-label={es.perfume.name}
        defaultValue={perfume.nombre}
        maxLength={80}
      />
      <select
        className="input"
        name="concentracion"
        aria-label={es.perfume.concentration}
        defaultValue={perfume.concentracion}
      >
        <option value="">{es.perfume.unknownConcentration}</option>
        {CONCENTRATIONS.map((value) => (
          <option key={value}>{value}</option>
        ))}
      </select>
      <fieldset className="chips">
        <legend>{es.perfume.families}</legend>
        {FAMILIES.map((family) => (
          <label className="chip" key={family}>
            <input
              type="checkbox"
              name="familias"
              value={family}
              defaultChecked={perfume.familias.includes(family)}
            />
            {es.perfume.familyNames[family]}
          </label>
        ))}
      </fieldset>
      <fieldset className="chips">
        <legend>{es.perfume.intensity}</legend>
        {INTENSITIES.map((intensity) => (
          <label className="chip" key={intensity}>
            <input
              type="radio"
              name="intensidad"
              value={intensity}
              defaultChecked={perfume.intensidad === intensity}
            />
            {es.perfume.intensityNames[intensity]}
          </label>
        ))}
      </fieldset>
      <input
        className="input"
        name="acordes"
        aria-label={es.perfume.accords}
        placeholder={es.perfume.accords}
        defaultValue={perfume.acordes.join(', ')}
      />
    </>
  )
}
