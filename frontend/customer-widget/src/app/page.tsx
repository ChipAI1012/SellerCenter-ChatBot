'use client';

import { useRouter } from 'next/navigation';
import { MessageCircle } from 'lucide-react';

export default function Home() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow-xl p-8 mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome to Seller Center Chat
          </h1>
          <p className="text-lg text-gray-600 mb-6">
            Get instant support from our sellers powered by AI assistance.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-blue-50 p-6 rounded-lg">
              <h3 className="font-semibold text-lg mb-2">🤖 AI-Powered</h3>
              <p className="text-gray-600">
                Get instant responses from AI agents for common questions
              </p>
            </div>
            <div className="bg-green-50 p-6 rounded-lg">
              <h3 className="font-semibold text-lg mb-2">⚡ Real-time</h3>
              <p className="text-gray-600">
                Connect with sellers instantly via WebSocket communication
              </p>
            </div>
            <div className="bg-purple-50 p-6 rounded-lg">
              <h3 className="font-semibold text-lg mb-2">🎯 Smart Routing</h3>
              <p className="text-gray-600">
                Messages automatically routed to the right agent or AI
              </p>
            </div>
          </div>

          <button
            onClick={() => router.push('/chat')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Start Chatting
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-xl p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">How It Works</h2>
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="bg-blue-100 text-blue-600 w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0">
                1
              </div>
              <div>
                <h3 className="font-semibold mb-1">Start a Conversation</h3>
                <p className="text-gray-600">
                  Click the chat button to begin a conversation with a seller
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="bg-blue-100 text-blue-600 w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0">
                2
              </div>
              <div>
                <h3 className="font-semibold mb-1">Get Instant Responses</h3>
                <p className="text-gray-600">
                  AI agents handle common questions about products, orders, and availability
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="bg-blue-100 text-blue-600 w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0">
                3
              </div>
              <div>
                <h3 className="font-semibold mb-1">Connect with Agents</h3>
                <p className="text-gray-600">
                  Complex questions are seamlessly transferred to human agents
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Chat Button */}
      <button
        onClick={() => router.push('/chat')}
        className="fixed bottom-6 right-6 bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-lg transition-all hover:scale-110"
        aria-label="Open chat"
      >
        <MessageCircle size={24} />
      </button>
    </main>
  );
}
