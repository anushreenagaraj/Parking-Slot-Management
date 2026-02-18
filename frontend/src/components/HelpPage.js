import { useState, useEffect } from 'react';
import axios from 'axios';
import { HelpCircle, Book, ChevronDown, ChevronUp } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const HelpPage = () => {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchFAQ();
  }, []);

  const fetchFAQ = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/faq`);
      setFaqs(response.data);
    } catch (error) {
      console.error('Error fetching FAQ:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['all', ...new Set(faqs.map((faq) => faq.category))];
  const filteredFAQs = filter === 'all' ? faqs : faqs.filter((faq) => faq.category === filter);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div data-testid="help-page" className="fade-in">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Help & Instructions</h1>
        <p className="text-gray-600">Learn how to use the parking management system</p>
      </div>

      <div className="filter-tabs">
        {categories.map((category) => (
          <button
            key={category}
            data-testid={`filter-${category.toLowerCase()}`}
            onClick={() => setFilter(category)}
            className={`filter-tab ${filter === category ? 'active' : ''}`}
          >
            {category.charAt(0).toUpperCase() + category.slice(1)}
          </button>
        ))}
      </div>

      <div className="glass-effect rounded-xl p-6">
        <div className="space-y-3">
          {filteredFAQs.map((faq) => (
            <div
              key={faq.id}
              data-testid={`faq-${faq.id}`}
              className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden"
            >
              <button
                data-testid={`faq-toggle-${faq.id}`}
                onClick={() => setExpandedId(expandedId === faq.id ? null : faq.id)}
                className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'var(--maroon-100)' }}>
                    <HelpCircle className="w-5 h-5" style={{ color: 'var(--primary-maroon)' }} />
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-gray-900">{faq.question}</p>
                    <p className="text-xs text-gray-500 mt-1">{faq.category}</p>
                  </div>
                </div>
                {expandedId === faq.id ? (
                  <ChevronUp className="w-5 h-5 text-gray-400" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                )}
              </button>
              {expandedId === faq.id && (
                <div className="p-4 pt-0 border-t border-gray-200 bg-gray-50">
                  <p className="text-gray-700 leading-relaxed">{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 glass-effect rounded-xl p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'var(--maroon-100)' }}>
            <Book className="w-6 h-6" style={{ color: 'var(--primary-maroon)' }} />
          </div>
          <div>
            <h3 className="font-bold text-lg text-gray-900 mb-2">Need More Help?</h3>
            <p className="text-gray-600 mb-4">
              If you can't find the answer you're looking for in the FAQ, please raise a concern and our
              admin team will assist you.
            </p>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Use the "My Concerns" page to submit your query</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Admin typically responds within a few hours during business hours</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>You'll be notified once admin responds to your concern</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpPage;
