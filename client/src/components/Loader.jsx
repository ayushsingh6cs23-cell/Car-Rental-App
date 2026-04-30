const Loader = ({ label = 'Loading...' }) => {
  return (
    <div className="py-14 flex flex-col items-center justify-center gap-3 text-slate-600">
      <div className="h-10 w-10 rounded-full border-4 border-slate-200 border-t-skyGlow animate-spin" />
      <p>{label}</p>
    </div>
  );
};

export default Loader;
