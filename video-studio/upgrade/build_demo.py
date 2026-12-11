"""Build the demo project the Upgrade Analyzer video runs on: real HCM 9.2 definitions from the HR92U052 demo export,
with Oracle-style updates (marked DEMO) and customer-style customizations (marked HRMOD, by HRDEV01 / HRDEV02).

No customer data: every object comes from the user's own HCM demo database export; the changes are written here and
are visibly marked as demo changes.

    python build_demo.py   -> <analyzer>/source_code/demo_project/{delivered,source}/*.XML

The analyzer then runs with  --delivered .../delivered --source .../source  (the demo export stays the base).
"""
import os
import re

import hcm

OUT = os.path.join(hcm.ANALYZER, "source_code", "demo_project")
DLV_STAMP, SRC_STAMP = "2026-11-24-09.12.40.000000", "2025-06-18-14.03.11.000000"

# ---------------------------------------------------------------------------------------------------------------
# PeopleCode edits: (old text, new text) replacements, applied to the base program
# ---------------------------------------------------------------------------------------------------------------
CONFLICTS = {
    ("EMAIL_ADDRESSES", "EMAIL_ADDR", "SaveEdit"): dict(
        oracle=[('   If &nbr_Loc = 0 Then\n      Error MsgGet(1500, 169, "Email address must contain the @ character.");',
                 '   /* DEMO 2611-07: reject a second @ */\n'
                 '   If &nbr_Loc = 0 Or Find("@", &str_Email, &nbr_Loc + 1) > 0 Then\n'
                 '      Error MsgGet(1500, 169, "Email address must contain exactly one @ character.");')],
        custom=[('   If &nbr_Loc = 0 Then\n      Error MsgGet(1500, 169, "Email address must contain the @ character.");',
                 '   /* HRMOD-014 HRDEV01: no spaces in an email address */\n'
                 '   If &nbr_Loc = 0 Or Find(" ", &str_Email) > 0 Then\n'
                 '      Error MsgGet(31000, 14, "Enter an email address with one @ and no spaces.");')]),
    ("PERSONAL_PHONE", "EMPLID", "SaveEdit"): dict(
        oracle=[('         If &PHONE_count2 <> 0 Then\n            Error MsgGet(1000, 1144, "One and only one Phone must be selected as Preferred Phone.");',
                 '         If &PHONE_count2 <> 0 And\n               %Mode <> "L" Then /* DEMO 2611-12 */\n'
                 '            Error MsgGet(1000, 1144, "One and only one Phone must be selected as Preferred Phone.");')],
        custom=[('         If &PHONE_count2 <> 0 Then\n            Error MsgGet(1000, 1144, "One and only one Phone must be selected as Preferred Phone.");',
                 '         If &PHONE_count2 <> 0 Then /* HRMOD-022 HRDEV02 */\n'
                 '            Error MsgGet(31000, 22, "Mark exactly one phone number as preferred.");')]),
    ("COMPENSATION", "EMPLID", "SaveEdit"): dict(
        oracle=[('   If INSTALLATION.INSTALLED_PAY_NA = "Y" Or\n         INSTALLATION.INSTALLED_PAY_INT = "Y" Then',
                 '   If INSTALLATION.INSTALLED_PAY_NA = "Y" Or\n         INSTALLATION.INSTALLED_PAY_INT = "Y" Or\n'
                 '         INSTALLATION.INSTALLED_GP = "Y" Then /* DEMO 2611-03: Global Payroll too */')],
        custom=[('   If INSTALLATION.INSTALLED_PAY_NA = "Y" Or\n         INSTALLATION.INSTALLED_PAY_INT = "Y" Then',
                 '   If (INSTALLATION.INSTALLED_PAY_NA = "Y" Or\n         INSTALLATION.INSTALLED_PAY_INT = "Y") And\n'
                 '         %OperatorId <> "HR_BATCH" Then /* HRMOD-031 HRDEV01: skip for the interface user */')]),
}

# clean merges: the customer changed the top of the program, Oracle a line further down
CLEAN = {
    ("COMPENSATION", "COMPRATE", "FieldEdit"): dict(
        oracle=[('      Warning MsgGet(1800, 43, "");', '      Warning MsgGet(1800, 43, "This employee has salary packaging; review the packaged amounts."); /* DEMO 2611-21 */')],
        custom=[('/*Asia Pac - Salary Packaging */',
                 '/* HRMOD-040 HRDEV02: warn on a raise above 20% */\n'
                 'If PriorValue(COMPENSATION.COMPRATE) > 0 And\n'
                 '      COMPENSATION.COMPRATE > PriorValue(COMPENSATION.COMPRATE) * 1.2 Then\n'
                 '   Warning MsgGet(31000, 40, "This rate is more than 20% above the prior rate.");\n'
                 'End-If;\n/* End HRMOD-040 */\n\n/*Asia Pac - Salary Packaging */')]),
    ("NAMES", "EFFDT", "FieldChange"): dict(oracle="tail", custom="head"),
    ("PER_ORG_ASGN", "EMPLID", "SaveEdit"): dict(oracle="tail", custom="head"),
    ("PERS_DATA_EFFDT", "EFFDT", "SaveEdit"): dict(oracle="tail", custom="head"),
    ("COMPENSATION", "COMP_RATECD", "RowInit"): dict(oracle="tail", custom="head"),
}

# a clean merge whose customer lines use a record Oracle changed in this project
DEPENDENCY = {
    ("ADDRESSES", "EMPLID", "SaveEdit"): dict(
        oracle="tail",
        custom=[(None, '/* HRMOD-052 HRDEV01: an address needs a phone on file */\n'
                       'If None(PERSONAL_PHONE.PHONE) Then\n'
                       '   Warning MsgGet(31000, 52, "Add a phone number for this address.");\n'
                       'End-If;\n/* End HRMOD-052 */\n')])}

# customized, Oracle did not touch them
KEEP_YOURS = [("PER_ORG_ASGN", "PROBATION_DT", "SaveEdit"), ("NAMES", "EFFDT", "FieldEdit")]

TAKE_DELIVERED = [
    ("COMPENSATION", "CHANGE_AMT", "FieldChange"), ("COMPENSATION", "CHANGE_PCT", "FieldChange"),
    ("COMPENSATION", "COMP_FREQUENCY", "FieldEdit"), ("COMPENSATION", "COMP_EFFSEQ", "RowInsert"),
    ("COMPENSATION", "COMP_PCT", "FieldEdit"), ("COMPENSATION", "RATE_CODE_GROUP", "FieldEdit"),
    ("COMPENSATION", "COMP_RATECD", "SaveEdit"), ("COMPENSATION", "COMP_RATECD", "RowInsert"),
    ("ADDRESSES", "EFFDT", "FieldChange"), ("ADDRESSES", "ADDRESS_TYPE", "RowInit"), ("ADDRESSES", "EMPLID", "RowInit"),
    ("ADDRESSES", "EMPLID", "SavePreChange"), ("ADDRESSES", "EMPLID", "SavePostChange"),
    ("EMAIL_ADDRESSES", "EMPLID", "SaveEdit"), ("PERSONAL_PHONE", "PREF_PHONE_FLAG", "FieldChange"),
    ("NAMES", "EFFDT", "RowInsert"), ("NAMES", "EMPLID", "SavePostChange"), ("PERS_DATA_EFFDT", "EFFDT", "FieldEdit"),
    ("PERS_DATA_EFFDT", "EMPLID", "RowInit"), ("PER_ORG_ASGN", "CMPNY_DT_OVR", "FieldChange"),
    ("PER_ORG_ASGN", "SERVICE_DT_OVR", "FieldChange"), ("PER_ORG_ASGN", "EMPLID", "Workflow"),
]
IDENTICAL = [("COMPENSATION", "COMP_PCT", "FieldChange"), ("COMPENSATION", "FTE_INDICATOR", "FieldChange"),
             ("PERS_DATA_EFFDT", "LANG_CD", "FieldChange"), ("ADDRESSES", "EFFDT", "FieldEdit"),
             ("PERSONAL_PHONE", "PHONE_TYPE", "SaveEdit")]
NEW = [("EMAIL_ADDRESSES", "PREF_EMAIL_FLAG", "FieldChange"), ("PERS_DATA_EFFDT", "REG_REGION", "FieldChange")]
DELETE = ("NAMES", "EMPLID", "RowDelete")                         # not customized: delete as delivered
REVIEW_DELETE = ("PERS_DATA_EFFDT", "SEX", "FieldChange")          # customized: a developer confirms

# records and fields
RECORDS_TAKE = {"PERSONAL_PHONE": ("Personal Data - Phone Numbers", "Personal Data - Phone Numbers (DEMO 2611-30)"),
                "EMAIL_ADDRESSES": ("Email Addresses", "Email Addresses (DEMO 2611-31)")}
RECORD_MERGE = "ADDRESSES"     # customer changed the query security record, Oracle the description: medium confidence
FIELD_TAKE = ("EMAIL_ADDR", "<nLength>70</nLength>", "<nLength>100</nLength>")
FIELD_KEEP = "PREF_PHONE_FLAG"


# ---------------------------------------------------------------------------------------------------------------
def head_tail(code, where, who, n):
    lines = code.split("\n")
    if where == "head":
        i = next((k for k, l in enumerate(lines) if l.strip() and not l.strip().startswith(("/*", "Declare", "Component",
                  "Global", "import", "Local"))), 0)
        block = [f"/* HRMOD-{n:03d} {who}: log the change for HR audit */",
                 'If %Mode = "C" Then',
                 '   SQLExec("INSERT INTO PS_Z_HR_AUDIT (OPRID, COMPONENT, AUDIT_DTTM) VALUES (:1, :2, %CurrentDateTimeIn)", %OperatorId, %Component);',
                 "End-If;", f"/* End HRMOD-{n:03d} */", ""]
        return "\n".join(lines[:i] + block + lines[i:])
    # Oracle: a comment and a guard near the end, away from the customer's lines
    j = max(k for k, l in enumerate(lines) if l.strip()) - 1
    block = [f"/* DEMO 2611-{n:02d}: re-check after the update */"]
    return "\n".join(lines[:j] + block + lines[j:])


def apply(code, edits, who="", n=0):
    if isinstance(edits, str):
        return head_tail(code, edits, who, n)
    for old, new in edits:
        if old is None:
            code = new + code
        else:
            assert old in code, (old[:60], code[:200])
            code = code.replace(old, new, 1)
    return code


def oracle_comment(code, n):
    """a small Oracle-style change for objects the customer never touched"""
    lines = code.split("\n")
    i = next((k for k, l in enumerate(lines) if l.strip() and not l.strip().startswith("/*")), 0)
    return "\n".join(lines[:i] + [f"/* DEMO 2611-{n:02d}: updated for this release */"] + lines[i:])


def main():
    dlv, src, deletes = [], [], []
    pc = lambda k: hcm.instance("PCM", k)
    dstamp = lambda t: hcm.set_oprid(t, "PPLSOFT", DLV_STAMP)
    custom = lambda t, who: hcm.set_oprid(t, who, SRC_STAMP)
    n = 40
    for i, (k, e) in enumerate({**CONFLICTS, **CLEAN, **DEPENDENCY}.items()):
        base = pc(k)
        code = hcm.pcode(base)
        who = "HRDEV01" if i % 2 == 0 else "HRDEV02"
        n += 1
        dlv.append(dstamp(hcm.with_pcode(base, apply(code, e["oracle"], who, n))))
        src.append(custom(hcm.with_pcode(base, apply(code, e["custom"], who, 100 + n)), who))
    for i, k in enumerate(KEEP_YOURS):
        base = pc(k)
        who = "HRDEV02"
        dlv.append(dstamp(base))
        src.append(custom(hcm.with_pcode(base, head_tail(hcm.pcode(base), "head", who, 60 + i)), who))
    for i, k in enumerate(TAKE_DELIVERED):
        base = pc(k)
        dlv.append(dstamp(hcm.with_pcode(base, oracle_comment(hcm.pcode(base), 70 + i))))
        src.append(base)
    for k in IDENTICAL:
        dlv.append(dstamp(pc(k)))
        src.append(pc(k))
    for i, k in enumerate(NEW):
        base = pc(k)
        dlv.append(dstamp(hcm.with_pcode(base, oracle_comment(hcm.pcode(base), 95 + i))))
    src.append(pc(DELETE))
    rv = pc(REVIEW_DELETE)
    src.append(custom(hcm.with_pcode(rv, head_tail(hcm.pcode(rv), "head", "HRDEV01", 70)), "HRDEV01"))
    deletes = [DELETE, REVIEW_DELETE]
    for rec, (old, new) in RECORDS_TAKE.items():
        base = hcm.instance("RDM", [rec])
        dlv.append(dstamp(base.replace(f"<szRecDescr>{old}</szRecDescr>", f"<szRecDescr>{new}</szRecDescr>", 1)))
        src.append(base)
    base = hcm.instance("RDM", [RECORD_MERGE])
    old = re.search(r"<szRecDescr>([^<]*)</szRecDescr>", base).group(1)
    dlv.append(dstamp(base.replace(f"<szRecDescr>{old}</szRecDescr>", f"<szRecDescr>{old} (DEMO 2611-32)</szRecDescr>", 1)))
    qs = re.search(r"<szQrySecRecName>([^<]*)</szQrySecRecName>", base).group(1)
    src.append(custom(base.replace(f"<szQrySecRecName>{qs}</szQrySecRecName>",
                                   "<szQrySecRecName>Z_PERS_SRCH_SEC</szQrySecRecName>", 1), "HRDEV02"))
    f, a, b = FIELD_TAKE
    base = hcm.instance("FIELD", [f])
    dlv.append(dstamp(base.replace(a, b, 1)))
    src.append(base)
    base = hcm.instance("FIELD", [FIELD_KEEP])
    dlv.append(dstamp(base))
    long = re.search(r"<szLongName>([^<]*)</szLongName>", base).group(1)
    src.append(custom(base.replace(f"<szLongName>{long}</szLongName>", "<szLongName>Preferred phone (HR)</szLongName>", 1), "HRDEV02"))

    os.makedirs(f"{OUT}/delivered", exist_ok=True)
    os.makedirs(f"{OUT}/source", exist_ok=True)
    write(f"{OUT}/delivered/HCM_DEMO_UPD.XML", project("HCM_DEMO_UPD", "Demo update project (DEMO changes)", deletes) + dlv)
    write(f"{OUT}/source/HCM_DEMO_SOURCE.XML", project("HCM_DEMO_SOURCE", "Customized source (HRMOD changes)", []) + src)
    print(f"delivered {len(dlv)} objects + {len(deletes)} deletes, source {len(src)} objects -> {OUT}")


def project(name, descr, deletes):
    """a PJM instance (from the analyzer's own test export) renamed, with Delete items for `deletes`"""
    t = open(os.path.join(hcm.ANALYZER, "source_code", "oracle_delivered", "TEST_DELIVERED.XML"), encoding="utf-8") \
        .read().split("<instance class=")[1]
    t = '  <instance class=' + t.rsplit("</instance>", 1)[0] + "</instance>\n"
    t = re.sub(r"<szProjectName>[^<]*</szProjectName>", f"<szProjectName>{name}</szProjectName>", t)
    t = re.sub(r"<szProjectDescr>[^<]*</szProjectDescr>", f"<szProjectDescr>{descr}</szProjectDescr>", t)
    t = re.sub(r"<szSrcDBName>[^<]*</szSrcDBName>", "<szSrcDBName>HR92U052</szSrcDBName>", t)
    rows = "".join(
        "            <row>\n              <eObjectType>8</eObjectType>\n"
        + "".join(f"              <szObjectValue_{i}>{v}</szObjectValue_{i}>\n" for i, v in enumerate([*k, ""][:4]))
        + "".join(f"              <eObjectID_{i}>{x}</eObjectID_{i}>\n" for i, x in enumerate((1, 2, 12, 0)))
        + "              <bExecute>0</bExecute>\n              <eSourceStatus>0</eSourceStatus>\n"
          "              <eTargetStatus>0</eTargetStatus>\n              <eUpgradeAction>1</eUpgradeAction>\n"
          "              <bTakeAction>1</bTakeAction>\n              <bCopyDone>0</bCopyDone>\n"
          "              <eRowStatus>3</eRowStatus>\n            </row>\n" for k in deletes)
    t = re.sub(r'(<rowset name="PjmPit" size=")\d+(" count=")\d+(">\n).*?(\s*</rowset>)',
               lambda m: f"{m.group(1)}{856 * max(1, len(deletes))}{m.group(2)}{len(deletes)}{m.group(3)}{rows.rstrip()}{m.group(4)}",
               t, count=1, flags=re.S)
    return [t]


def write(path, instances):
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write("<?xml version='1.0'?>\n  <!--Warning : Don't edit this file -->\n")
        for t in instances:
            f.write(t if t.endswith("\n") else t + "\n")


if __name__ == "__main__":
    main()
