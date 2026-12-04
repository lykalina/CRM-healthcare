import type { ReactNode } from 'react';

interface PageHeaderProps {
    title: string;
    subtitle?: ReactNode;
    actions?: ReactNode;
    withCard?: boolean;
    className?: string;
}

export default function PageHeader({
                                       title,
                                       subtitle,
                                       actions,
                                       withCard = false,
                                       className = '',
                                   }: PageHeaderProps) {
    if (!withCard) {
        return (
            <header className={`pt-[16px] lg:pt-0 lg:h-[84px] ${className}`}>
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-[16px]">
                    <div>
                        <h1 className="font-title text-[22px] sm:text-[26px] lg:text-[34px] text-font-accent font-semibold">
                            {title}
                        </h1>
                        {subtitle && (
                            <div className="text-[14px] lg:text-[18px] text-font-primary mt-[8px] lg:mt-[20px]">
                                {subtitle}
                            </div>
                        )}
                    </div>
                    {actions && (
                        <div className="flex flex-wrap items-center gap-[15px] shrink-0">
                            {actions}
                        </div>
                    )}
                </div>
            </header>
        );
    }

    return (
        <header className={`rounded-[10px] pt-[20px] lg:pt-[44px] pb-[28px] px-[20px] bg-bg-card font-semibold text-[30px] text-font-accent ${className}`}>
            <h1 className='font-title text-[22px] sm:text-[26px] lg:text-[30px] text-font-accent font-semibold'>{title}</h1>
            {(actions || subtitle) && (
                <div className="flex flex-col sm:flex-row sm:items-center gap-[15px] mt-[20px]">
                    {subtitle && <div className="text-[14px] lg:text-[18px] text-font-primary">{subtitle}</div>}
                    {actions && <div className="flex flex-wrap gap-[15px]">{actions}</div>}
                </div>
            )}
        </header>
    );
}