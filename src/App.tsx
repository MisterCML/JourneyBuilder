import { JourneyBuilder } from './components/JourneyBuilder';
import { mockJourneyData } from './utils/mockData';

function App() {
  return <JourneyBuilder initialData={mockJourneyData} />;
}

export default App;

