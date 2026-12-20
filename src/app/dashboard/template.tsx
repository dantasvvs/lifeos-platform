/** Re-mounted on every navigation inside the app, so each page enters with a short rise. */
export default function DashboardTemplate({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
