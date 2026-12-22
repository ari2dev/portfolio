import Magnetic from './Magnetic'

// Botón circular grande: se deja atraer por el cursor y, al pasar, un círculo
// de color sube desde abajo y lo rellena. tone="light" para fondos oscuros.
export default function RoundButton({ href, children, tone = 'ink', size = 'w-36 h-36 sm:w-44 sm:h-44', className = '', ...rest }) {
  const base = tone === 'light' ? 'bg-paper text-ink hover:text-white' : 'bg-ink text-paper hover:text-white'
  return (
    <Magnetic strength={0.4} className={`inline-block ${className}`}>
      <a href={href} {...rest}
        className={`group relative grid place-items-center ${size} rounded-full overflow-hidden isolate shadow-[0_20px_50px_-20px_rgb(0_0_0/0.45)] transition-colors duration-300 ${base}`}>
        <span aria-hidden="true"
          className="absolute -inset-[10%] -z-10 rounded-full bg-accent translate-y-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0" />
        <span className="px-4 text-center text-sm font-medium">{children}</span>
      </a>
    </Magnetic>
  )
}
