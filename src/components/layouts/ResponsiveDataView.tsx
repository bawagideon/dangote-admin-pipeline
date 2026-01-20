import { Shield } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

type Column<T> = {
    header: string;
    accessorKey: keyof T;
    cell?: (item: T) => React.ReactNode;
};

type ResponsiveDataViewProps<T> = {
    data: T[];
    columns: Column<T>[];
    titleAccessor: keyof T;
    statusAccessor: keyof T;
    dateAccessor: keyof T;
    onRowClick?: (item: T) => void;
};

export function ResponsiveDataView<T extends { id: string }>({
    data,
    columns,
    titleAccessor,
    statusAccessor,
    dateAccessor,
    onRowClick,
}: ResponsiveDataViewProps<T>) {
    return (
        <>
            {/* Desktop: Shadcn-style Table */}
            <div className="hidden md:block rounded-md border">
                <table className="w-full text-sm text-left">
                    <thead className="bg-muted/50 border-b">
                        <tr>
                            {columns.map((col) => (
                                <th key={String(col.accessorKey)} className="p-4 font-medium">{col.header}</th>
                            ))}
                            <th className="p-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.map((row) => (
                            <tr key={row.id} className="border-b hover:bg-muted/50 cursor-pointer" onClick={() => onRowClick?.(row)}>
                                {columns.map((col) => (
                                    <td key={String(col.accessorKey)} className="p-4">
                                        {col.cell ? col.cell(row) : String(row[col.accessorKey])}
                                    </td>
                                ))}
                                <td className="p-4">
                                    <button className="text-blue-600 hover:underline">View</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Mobile: Bento Cards */}
            <div className="md:hidden space-y-4">
                {data.map((row) => (
                    <div
                        key={row.id}
                        className="bg-card text-card-foreground rounded-xl border shadow-sm p-4 flex flex-col gap-3 cursor-pointer active:scale-95 transition-transform"
                        onClick={() => onRowClick?.(row)}
                    >
                        <div className="flex justify-between items-start">
                            <span className={clsx("px-2 py-1 rounded-full text-xs font-bold uppercase", {
                                'bg-green-100 text-green-800': String(row[statusAccessor]) === 'paid' || String(row[statusAccessor]) === 'closed',
                                'bg-yellow-100 text-yellow-800': String(row[statusAccessor]) === 'processing' || String(row[statusAccessor]) === 'review',
                                'bg-gray-100 text-gray-800': String(row[statusAccessor]) === 'idle' || String(row[statusAccessor]) === 'submitted',
                                'bg-red-100 text-red-800': String(row[statusAccessor]) === 'escalated' || String(row[statusAccessor]) === 'rejected',
                            })}>
                                {String(row[statusAccessor])}
                            </span>
                            <span className="text-xs text-muted-foreground">{String(row[dateAccessor])}</span>
                        </div>

                        <h3 className="text-lg font-bold leading-tight">{String(row[titleAccessor])}</h3>

                        <div className="mt-auto pt-2 border-t flex justify-between items-center">
                            <span className="text-sm text-muted-foreground">ID: {row.id.slice(0, 8)}</span>
                            <button className="bg-primary text-black bg-blue-500 rounded-md px-3 py-1 text-sm font-medium">
                                View Details
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </>
    );
}
