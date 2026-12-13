import warnings; warnings.filterwarnings("ignore")
import pandas as pd, chainladder as cl
paid = {2021: [100,150,160,168], 2022: [125,180,203], 2023: [135,210], 2024: [160]}
prem = {2021:250, 2022:280, 2023:300, 2024:320}
rows=[]
for y,r in paid.items():
    for j,v in enumerate(r):
        rows.append({"origin":str(y),"valuation":str(y+j)+"-12-31","paid":v,"premium":prem[y]})
df=pd.DataFrame(rows)
tri=cl.Triangle(df,origin="origin",development="valuation",columns=["paid"],cumulative=True)
ep=cl.Triangle(df[df.valuation.str.startswith("2024")],origin="origin",development="valuation",columns=["premium"],cumulative=True).latest_diagonal
dev=cl.Development().fit(tri); print("ldf", dev.ldf_.values.round(4).ravel())
m=cl.MackChainladder().fit(tri)
print("CL ibnr", m.ibnr_.values.round(2).ravel(), "total", round(float(m.ibnr_.sum()),2))
print("sigma2", (dev.sigma_.values**2).round(4).ravel())
print("mack se", m.mack_std_err_.values[...,-1].round(2).ravel() if hasattr(m,'mack_std_err_') else None)
print(m.summary_.values.round(2))
print("total mack se", round(float(m.total_mack_std_err_.values.ravel()[0]),2))
bf=cl.BornhuetterFerguson(apriori=0.8).fit(tri,sample_weight=ep); print("BF", bf.ibnr_.values.round(2).ravel(), round(float(bf.ibnr_.sum()),2))
cc=cl.CapeCod().fit(tri,sample_weight=ep); print("CapeCod", cc.ibnr_.values.round(2).ravel(), round(float(cc.ibnr_.sum()),2), "elr", cc.apriori_.values.round(4).ravel()[:1])
bk=cl.Benktander(apriori=0.8,n_iters=2).fit(tri,sample_weight=ep); print("Benktander ult", bk.ultimate_.values.round(2).ravel())
