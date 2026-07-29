type PlaceholderPageProps = {
  title: string;
};

export default function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <section className="page">
      <div className="page-header">
        <h2>{title}</h2>
      </div>
      <div className="empty-state">화면 뼈대가 준비되었습니다.</div>
    </section>
  );
}
