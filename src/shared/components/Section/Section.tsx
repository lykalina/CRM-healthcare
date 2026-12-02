
import SectionIcon from '../../icons/SectionIcon/SectionIcon';
import Tabs from '../Tabs/Tabs';
import Button from '../Button/Button';
import DropdownButton from '../DropdownButton/DropdownButton';
import {
    useSectionViewModel,
    type InfoProps,
    type SectionMode,
} from './useSectionViewModel';
import type { TabItem } from '../Tabs/Tabs';

interface SectionProps {
    title: string;
    tabs: TabItem[];
    info: InfoProps[];
    customerId: string;
}

export default function Section({
                                    title,
                                    tabs,
                                    info,
                                    customerId,
                                }: SectionProps) {
    const {
        sectionTabs,
        activeTabInfo,
        mode,
        modeLabels,
        modeItems,
        draftRow,
        editedRows,
        showError,
        hasDraft,
        handleSelectTab,
        handleSaveDraft,
        handleSaveChanges,
        getDraftInputHandler,
        getDraftSelectHandler,
        getDraftInputKeyDownHandler,
        getDeleteRowHandler,
        getEditRowChangeHandler,
        getEditRowSelectHandler,
        getEditRowKeyDownHandler,
    } = useSectionViewModel(tabs, info, customerId);

    return (
        <section className="flex flex-col">
            <div className="mt-[16px] ml-auto mb-[20px]">
                <DropdownButton
                    title={modeLabels[mode as SectionMode]}
                    variant="secondary"
                    items={modeItems}
                />
            </div>

            <div className="bg-bg-card rounded-[10px] pb-[20px] lg:pb-[30px] min-w-0 w-full">
                <header className="bg-bg-secondary rounded-[10px] text-bg-card p-[12px] lg:p-[17px] font-semibold text-[16px] sm:text-[20px] lg:text-[30px] flex items-center gap-[10px] lg:gap-[14px]">
                    <SectionIcon />
                    <span className="break-words min-w-0">
                        {title}
                    </span>
                </header>

                <div className="mt-[16px] lg:mt-[30px]">
                    <Tabs
                        tabs={sectionTabs}
                        onSelect={handleSelectTab}
                    />

                    {(!activeTabInfo || activeTabInfo.data.length === 0) && (
                        <p className="px-[14px] lg:pl-[20px] mt-[16px] lg:mt-[20px]">
                            No information
                        </p>
                    )}

                    {activeTabInfo && activeTabInfo.columns.length > 0 && (
                        <div className="mt-[16px] lg:mt-[30px] px-[14px] lg:px-[20px] overflow-x-auto">
                            <table className="w-full border-collapse text-[12px] sm:text-[14px] lg:text-[16px] min-w-[700px]">
                                <thead>
                                <tr className="bg-bg-card">
                                    {mode === 'delete' && (
                                        <th className="w-[40px]" />
                                    )}

                                    {activeTabInfo.columns.map((col) => (
                                        <th
                                            key={col.key}
                                            className="text-left font-semibold text-text-primary px-[10px] lg:px-[14px] py-[10px] lg:py-[12px] border border-bg-border whitespace-nowrap"
                                        >
                                            {col.title}
                                        </th>
                                    ))}
                                </tr>
                                </thead>

                                <tbody>
                                {activeTabInfo.data.map((row) => (
                                    <tr
                                        key={row.id}
                                        className="bg-bg-card"
                                    >
                                        {mode === 'delete' && (
                                            <td className="border border-bg-border text-center">
                                                <button
                                                    type="button"
                                                    onClick={getDeleteRowHandler(row.id)}
                                                    aria-label="Delete row"
                                                    className="text-red-500 px-[8px] cursor-pointer"
                                                >
                                                    ✕
                                                </button>
                                            </td>
                                        )}

                                        {activeTabInfo.columns.map((col) => (
                                            <td
                                                key={col.key}
                                                className="px-[10px] lg:px-[14px] py-[8px] lg:py-[10px] border border-bg-border text-text-primary"
                                            >
                                                {mode === 'change' ? (
                                                    col.type === 'select' ? (
                                                        <select
                                                            value={
                                                                editedRows[row.id]?.[col.key] ??
                                                                row.values[col.key] ??
                                                                ''
                                                            }
                                                            onChange={getEditRowSelectHandler(
                                                                row.id,
                                                                col.key
                                                            )}
                                                            className="w-full bg-transparent outline-none text-text-secondary"
                                                        >
                                                            <option
                                                                value=""
                                                                disabled
                                                            >
                                                                {col.placeholder}
                                                            </option>

                                                            {col.options?.map((opt) => (
                                                                <option
                                                                    key={opt}
                                                                    value={opt}
                                                                >
                                                                    {opt}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    ) : (
                                                        <input
                                                            type={
                                                                col.type === 'number'
                                                                    ? 'number'
                                                                    : col.type === 'date'
                                                                        ? 'date'
                                                                        : 'text'
                                                            }
                                                            min={col.type === 'number' ? 0 : undefined}
                                                            step={col.type === 'number' ? 'any' : undefined}
                                                            value={
                                                                editedRows[row.id]?.[col.key] ??
                                                                row.values[col.key] ??
                                                                ''
                                                            }
                                                            onChange={getEditRowChangeHandler(
                                                                row.id,
                                                                col.key
                                                            )}
                                                            onKeyDown={getEditRowKeyDownHandler(col.type)}
                                                            className="w-full bg-transparent outline-none"
                                                        />
                                                    )
                                                ) : (
                                                    row.values[col.key] ?? ''
                                                )}
                                            </td>
                                        ))}
                                    </tr>
                                ))}

                                {mode === 'add' && (
                                    <tr className="bg-bg-card">
                                        {activeTabInfo.columns.map((col) => (
                                            <td
                                                key={col.key}
                                                className="border border-bg-border p-0"
                                            >
                                                {col.type === 'select' ? (
                                                    <select
                                                        value={draftRow[col.key] ?? ''}
                                                        onChange={getDraftSelectHandler(col.key)}
                                                        className="w-full px-[10px] lg:px-[14px] py-[8px] lg:py-[10px] bg-transparent outline-none text-text-secondary"
                                                    >
                                                        <option
                                                            value=""
                                                            disabled
                                                        >
                                                            {col.placeholder}
                                                        </option>

                                                        {col.options?.map((opt) => (
                                                            <option
                                                                key={opt}
                                                                value={opt}
                                                            >
                                                                {opt}
                                                            </option>
                                                        ))}
                                                    </select>
                                                ) : (
                                                    <input
                                                        type={
                                                            col.type === 'number'
                                                                ? 'number'
                                                                : col.type === 'date'
                                                                    ? 'date'
                                                                    : 'text'
                                                        }
                                                        min={col.type === 'number' ? 0 : undefined}
                                                        step={col.type === 'number' ? 'any' : undefined}
                                                        value={draftRow[col.key] ?? ''}
                                                        onChange={getDraftInputHandler(col.key)}
                                                        onKeyDown={getDraftInputKeyDownHandler(col.type)}
                                                        placeholder={col.placeholder}
                                                        className="w-full px-[10px] lg:px-[14px] py-[8px] lg:py-[10px] bg-transparent outline-none text-text-secondary placeholder:text-text-secondary"
                                                    />
                                                )}
                                            </td>
                                        ))}
                                    </tr>
                                )}
                                </tbody>
                            </table>

                            {showError && (
                                <p className="mt-[8px] text-red-500 text-[13px] lg:text-[16px]">
                                    Please fill in all fields correctly
                                </p>
                            )}

                            {mode === 'add' && hasDraft && (
                                <div className="flex justify-end mt-[16px]">
                                    <Button
                                        title="Save"
                                        icon={false}
                                        onClick={handleSaveDraft}
                                    />
                                </div>
                            )}

                            {mode === 'change' && Object.keys(editedRows).length > 0 && (
                                <div className="flex justify-end mt-[16px]">
                                    <Button
                                        title="Save changes"
                                        icon={false}
                                        onClick={handleSaveChanges}
                                    />
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
