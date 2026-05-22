export type EditorialVerticalStepperItem = {
  title: string
  description: string
}

type EditorialVerticalStepperProps = {
  items: EditorialVerticalStepperItem[]
  className?: string
}

export const EditorialVerticalStepper = ({ items, className }: EditorialVerticalStepperProps) => {
  return (
    <ol className={`formation-editorial-stepper ${className ?? ''}`.trim()}>
      {items.map((item, index) => (
        <li className="formation-editorial-stepper-item" key={item.title}>
          <span className="formation-editorial-stepper-marker" aria-hidden="true">
            {index + 1}
          </span>
          <div className="formation-editorial-stepper-content">
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
