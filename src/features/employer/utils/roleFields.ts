/**
 * The stored role is "Industry > Sub-role". The form shows it as two fields, so these convert between
 * the two forms.
 */

export interface RoleFields {
    industry: string;
    subRole: string;
}

export const splitRole = (role: string | undefined): RoleFields => {
    const [industry, ...rest] = (role ?? "").split(">");
    return { industry: industry.trim(), subRole: rest.join(">").trim() };
};

export const joinRole = (industry: string, subRole: string): string => {
    const trimmedSubRole = subRole.trim();
    return trimmedSubRole ? `${industry} > ${trimmedSubRole}` : industry;
};
