const DiagnosisResult = ({ result }) => {
  if (!result) return null;

  return (
    <div className="mt-6 p-4 bg-green-100 text-green-800 rounded shadow">
      <h3 className="font-semibold text-lg">Diagnosis Result</h3>
      <p className="mt-2">Status: {result.status}</p>
      <p>Confidence: {result.confidence}%</p>
      <p>Notes: {result.notes}</p>
    </div>
  );
};

export default DiagnosisResult;