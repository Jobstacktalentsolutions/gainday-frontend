import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { TableViewResponsePanelPayload } from "@/features/simulation-tasks/types";
import TaskChart from "@/features/simulation-tasks/charts/TaskChart";
import ClassificationAnswer from "../objectiveAnswers/ClassificationAnswer";
import BucketSelect from "../objectiveAnswers/BucketSelect";
import { ItemReasons } from "../objectiveAnswers/ItemReasons";
import { WrittenAnswer } from "./AnswerDock";
import ReadOnlyAnswerText from "./ReadOnlyAnswerText";
import ComposerTextArea from "./ComposerTextArea";
import { SHEET_CELL, SHEET_HEAD_CELL, SHEET_HEAD_STYLE, SHEET_TABLE, SHEET_WRAPPER, SheetLetterRow } from "@/components/ui/spreadsheet";
import type { ClassificationAnswerState } from "./types";

interface Props {
    payload: TableViewResponsePanelPayload;
    value: string;
    onChange: (value: string) => void;
    objectiveSlot?: ReactNode;
    classification?: ClassificationAnswerState;
    readOnly?: boolean;
}

const TableViewResponsePanelAnswer = ({
    payload,
    value,
    onChange,
    objectiveSlot,
    classification,
    readOnly,
}: Props) => {
    const { columns, rows } = payload.table;
    const inlineClassification = classification &&
        rows.length === classification.component.items.length &&
        rows.every((row, index) => row[0] === classification.component.items[index]);
    const headerCount = columns.length + (inlineClassification ? 1 : 0) + (inlineClassification && readOnly ? 1 : 0);

    return (
        <div className="flex w-full flex-col gap-4">
            <div className={SHEET_WRAPPER}>
                <table className={SHEET_TABLE}>
                    <thead>
                        <SheetLetterRow count={headerCount} />
                        <tr>
                            {columns.map((column, columnIndex) => (
                                <th
                                    key={column}
                                    style={SHEET_HEAD_STYLE}
                                    className={cn(SHEET_HEAD_CELL, columnIndex === 0 && "whitespace-nowrap")}
                                >
                                    {column}
                                </th>
                            ))}
                            {inlineClassification && <th style={SHEET_HEAD_STYLE} className={SHEET_HEAD_CELL}>Classification</th>}
                            {inlineClassification && readOnly && <th style={SHEET_HEAD_STYLE} className={cn(SHEET_HEAD_CELL, "min-w-64")}>Reason</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row, rowIndex) => (
                            <tr key={rowIndex}>
                                {row.map((cell, cellIndex) => (
                                    <td key={cellIndex} className={cn(SHEET_CELL, cellIndex === 0 && "whitespace-nowrap font-medium")}>{cell}</td>
                                ))}
                                {inlineClassification && classification && <td className={SHEET_CELL}><BucketSelect
                                    ariaLabel={`Classification for ${row[0]}`}
                                    buckets={classification.component.buckets}
                                    value={classification.response?.[row[0]]}
                                    onChange={(bucket) => classification.onChange({ ...classification.response, [row[0]]: bucket })}
                                    readOnly={readOnly}
                                /></td>}
                                {inlineClassification && classification && readOnly && <td className={SHEET_CELL}>{classification.reasons?.[row[0]]}</td>}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {inlineClassification ? null : classification ? (
                <>
                    <ClassificationAnswer component={classification.component} response={classification.response} onChange={classification.onChange} readOnly={readOnly} />
                    {readOnly && <ItemReasons component={classification.component} reasons={classification.reasons} />}
                </>
            ) : objectiveSlot}

            {classification && classification.response && Object.keys(classification.response).length > 0 && <details className="rounded-lg border border-neutral-200 p-3">
                <summary className="cursor-pointer text-sm font-medium text-neutral-700">Preview your classifications</summary>
                <TaskChart chart={{ type: "bar", categories: classification.component.buckets, series: [{ name: "Items", values: classification.component.buckets.map((bucket) => classification.component.items.filter((item) => classification.response?.[item] === bucket).length) }] }} />
            </details>}

            {readOnly ? (
                <ReadOnlyAnswerText value={value} />
            ) : (
                <WrittenAnswer><label className="flex flex-col gap-2 text-sm font-medium text-neutral-700">
                {classification ? "Additional response" : "Your response"}
                <ComposerTextArea
                    value={value}
                    onChange={onChange}
                    placeholder={payload.placeholder}
                    ariaLabel={classification ? "Additional response" : "Your response"}
                />
                </label></WrittenAnswer>
            )}
        </div>
    );
};

export default TableViewResponsePanelAnswer;
