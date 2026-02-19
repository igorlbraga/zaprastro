import Link from "next/link";

export default function Home() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-200">
      <Link href="https://home.igorbraga.com/r/dev">
        <button className="bg-orange-600 text-white py-2 px-4 cursor-pointer text-sm hover:bg-orange-500 hover:scale-105 transition-all rounded-md">
          WhatsApp
        </button>
      </Link>
    </div>
  );
}
