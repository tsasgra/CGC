interface SubjectIconProps {
  id: string;
  name?: string;
}

function resolveVariant(id: string, name?: string): { symbol: string; variant: string } {
  const normalizedId = id.toLowerCase();
  const normalizedName = (name ?? '').toLowerCase();

  if (normalizedId === 'gt1' || normalizedName.includes('giải tích 1')) {
    return { symbol: '∫', variant: 'gt1' };
  }
  if (
    normalizedId === 'ds' ||
    normalizedId.includes('linear') ||
    normalizedName.includes('đại số')
  ) {
    return { symbol: 'Σ', variant: 'ds' };
  }
  if (normalizedId === 'gt2' || normalizedName.includes('giải tích 2')) {
    return { symbol: '∂', variant: 'gt2' };
  }
  return { symbol: 'ƒ', variant: 'default' };
}

export function SubjectIcon({ id, name }: SubjectIconProps) {
  const { symbol, variant } = resolveVariant(id, name);
  return (
    <span aria-hidden="true" className="miu-subject-icon" data-variant={variant}>
      {symbol}
    </span>
  );
}
