'use client';

import { useActionState, useState } from 'react';
import { Button, Input, Surface, TBody, TD, TH, THead, TR, Table } from '@/components/ui';
import { setModelPriceAction, type ModelPriceActionState } from '@/servers/analytics/analytics.action';
import type { IModelPrice } from '@/types/interfaces/analytics.interface';

const initialState: ModelPriceActionState = { success: false, message: '' };

function PriceRow({ price }: { price: IModelPrice }) {
    const [state, formAction, pending] = useActionState(setModelPriceAction, initialState);
    const formId = `price-${price.modelName}`;
    // Controlled, so React's automatic form reset after the action cannot wipe a refused entry.
    const [input, setInput] = useState(String(price.inputUsdPerMillion ?? ''));
    const [output, setOutput] = useState(String(price.outputUsdPerMillion ?? ''));
    return (
        <TR className="align-top">
            <th scope="row" className="break-all px-3 py-2.5 text-left font-normal text-ink">{price.modelName}</th>
            <TD>
                <Input
                    form={formId}
                    name="inputUsdPerMillion"
                    inputMode="decimal"
                    size="sm"
                    aria-label={`Giá token vào của ${price.modelName}`}
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    className="w-28 text-right tabular-nums"
                />
            </TD>
            <TD>
                <Input
                    form={formId}
                    name="outputUsdPerMillion"
                    inputMode="decimal"
                    size="sm"
                    aria-label={`Giá token ra của ${price.modelName}`}
                    value={output}
                    onChange={(event) => setOutput(event.target.value)}
                    className="w-28 text-right tabular-nums"
                />
            </TD>
            <TD>
                <form id={formId} action={formAction} className="flex flex-col items-start gap-1">
                    <input type="hidden" name="modelName" value={price.modelName} />
                    <Button type="submit" size="sm" disabled={pending} aria-label={`Lưu giá ${price.modelName}`}>
                        Lưu giá
                    </Button>
                    {state.message && (
                        <span role={state.success ? 'status' : 'alert'}
                            className={`text-caption ${state.success ? 'text-success' : 'text-danger'}`}>
                            {state.message}
                        </span>
                    )}
                </form>
            </TD>
        </TR>
    );
}

/** Admin-entered model prices (GĐ4 R21): the AI cost is estimated from these, nothing else. */
export function AiModelPricesPanel({ prices }: { prices: IModelPrice[] }) {
    return (
        <Surface as="section" aria-labelledby="model-prices-title" className="p-5">
            <h2 id="model-prices-title" className="text-title-sm text-ink">
                Bảng giá model AI
            </h2>
            <p className="mt-0.5 text-caption text-ink-3">
                USD cho 1 triệu token. Model chưa có giá thì chi phí hiện &quot;Chưa có giá&quot;.
            </p>
            {prices.length === 0 ? (
                <p className="mt-4 text-body-sm text-ink-3">Chưa có model nào trong nhật ký AI</p>
            ) : (
                <div className="mt-3">
                    <Table className="min-w-[560px]" aria-labelledby="model-prices-title">
                        <THead>
                            <TR>
                                <TH>Model</TH>
                                <TH>Token vào</TH>
                                <TH>Token ra</TH>
                                <TH><span className="sr-only">Lưu</span></TH>
                            </TR>
                        </THead>
                        <TBody>
                            {prices.map(price => <PriceRow key={price.modelName} price={price} />)}
                        </TBody>
                    </Table>
                </div>
            )}
        </Surface>
    );
}
