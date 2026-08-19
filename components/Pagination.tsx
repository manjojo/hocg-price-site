import Link from "next/link";

export default function Pagination({
  page,
  totalPages,
  sort,
}: {
  page: number;
  totalPages: number;
  sort: string;
}) {
  return (
    <div className="flex justify-center items-center gap-4 mt-6 text-sm">
      {page > 1 ? (
        <Link href={`/?sort=${sort}&page=${page - 1}`} className="underline">
          이전
        </Link>
      ) : (
        <span className="text-gray-300">이전</span>
      )}
      <span>
        {page} / {totalPages}
      </span>
      {page < totalPages ? (
        <Link href={`/?sort=${sort}&page=${page + 1}`} className="underline">
          다음
        </Link>
      ) : (
        <span className="text-gray-300">다음</span>
      )}
    </div>
  );
}
