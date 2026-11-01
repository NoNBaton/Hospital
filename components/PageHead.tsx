export default function PageHead({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="pagehead">
      <div className="wrap">
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
    </div>
  );
}

export function PageBody({ children }: { children: React.ReactNode }) {
  return (
    <section className="section pagebody">
      <div className="wrap">{children}</div>
    </section>
  );
}