function PageContainer({ title, subtitle, actions, children }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            {title}
          </h1>

          {subtitle && (
            <p className="text-slate-500 mt-1">
              {subtitle}
            </p>
          )}
        </div>

        {actions && (
          <div className="flex gap-3">
            {actions}
          </div>
        )}
      </div>

      {children}
    </div>
  );
}

export default PageContainer;