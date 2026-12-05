import Icon from './Icon'

/*
 * Ikon pin pembuka Maps di baris kedua kartu/baris. Target sentuh 44px tanpa menambah tinggi baris.
 * Taruh di awal baris: di tengah, pin akan merebut tap yang seharusnya membuka edit.
 */
export default function MapsPin({ url, name, testId }: { url: string; name: string; testId: string }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`Buka Maps: ${name}`} className="relative z-10 -my-3.5 -mr-2 -ml-3.5 flex size-11 shrink-0 items-center justify-center text-accent" data-testid={testId}>
      <Icon name="pin" size={16} />
    </a>
  )
}
