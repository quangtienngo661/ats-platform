import type { IPublicOrganization } from '@ats-platform/types';
import { Globe, MapPin } from 'lucide-react';
import { Avatar, Surface } from '@/components/ui';

/** Second guard after the API's: an unreadable or non-http(s) address never becomes a link, nor breaks the page. */
function websiteOf(value: string | null): { href: string; label: string } | null {
    if (!value) return null;
    try {
        const { protocol, host } = new URL(value);
        return protocol === 'http:' || protocol === 'https:' ? { href: value, label: host } : null;
    } catch {
        return null;
    }
}

/** What the company tells candidates about itself; a field it left blank takes no space. */
export function CompanyCard({ organization }: { organization: IPublicOrganization }) {
    const { name, industry, description, address } = organization;
    const website = websiteOf(organization.website);

    return (
        <Surface variant="plain" className="p-5">
            <div className="flex items-center gap-3">
                <Avatar name={name} size={40} />
                <div className="min-w-0">
                    <h2 className="break-words text-body font-medium text-ink">{name}</h2>
                    {industry && <p className="break-words text-caption text-ink-3">{industry}</p>}
                </div>
            </div>
            {description && (
                <p className="mt-3 whitespace-pre-line break-words text-body-sm text-ink-2">{description}</p>
            )}
            {(address || website) && (
                <div className="mt-3 space-y-2 text-body-sm text-ink-2">
                    {address && (
                        <div className="flex items-start gap-2">
                            <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-ink-3" />
                            <p className="min-w-0 break-words">{address}</p>
                        </div>
                    )}
                    {website && (
                        <div className="flex items-start gap-2">
                            <Globe aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-ink-3" />
                            <a
                                href={website.href}
                                target="_blank"
                                rel="noopener noreferrer nofollow"
                                className="min-w-0 break-words text-accent-text hover:underline"
                            >
                                {website.label}
                            </a>
                        </div>
                    )}
                </div>
            )}
        </Surface>
    );
}
