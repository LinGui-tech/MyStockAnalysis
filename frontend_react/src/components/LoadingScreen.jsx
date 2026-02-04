
// Loading screen component
const LoadingScreen = () => {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-gray-950 z-50">
      <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-700 border-t-yellow-400 mb-4"></div>
      <div className="text-lg text-gray-300 font-medium">Loading...</div>
    </div>
  );
};

export default LoadingScreen;
