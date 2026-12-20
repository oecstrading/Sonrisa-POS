import secrets,tempfile,os,sqlite3
with tempfile.TemporaryDirectory() as folder:
    os.environ['SONRISA_HOME']=folder
    import register as r
    r.BACK.mkdir();r.db=r.connect()
    try:
        s=r.initial()
        pw=secrets.token_hex(18)
        s['users']={'mgr':r.account(pw,'manager'),'clerk':r.account(pw,'cashier')}
        r.commit(s,'mgr','fixture',r.uid(),{})
        import time
        r.sessions['QA']=('clerk',time.monotonic())
        def act(action,**b):return r.api(dict(action=action,tx=r.uid(),version=r.read()['version'],**b),'QA')
        def denied(action,**b):
            before=r.read()
            try:act(action,**b)
            except ValueError:
                after=r.read()
                for k in ['stock','orders','receipts','shifts']:assert before[k]==after[k]
                return
            raise AssertionError(action)
        c=dict(business='QA',address='QA',currency='XCD',logo='',tables=['One'],suppliers=['Demo'],methods=['cash','card'],ingredients=['tea'],opening={'Store':{},'Kitchen':{'tea':2000},'Bar':{}},menu={'Tea':dict(price=250,station='Kitchen',recipe={'tea':100})},vat=0,service=0,other=0,peripherals=dict(printer='test',drawer='manual',scanner='test'))
        r.execute(s,'mgr','config',{'config':c},r.uid());r.commit(s,'mgr','fixture',r.uid(),{})
        act('open',cash=100)
        ticket=dict(table='One',lines={'Tea':2},discount=100,approver='mgr')
        denied('send',**ticket,approval='wrong-password')
        assert act('send',**ticket,approval=pw)['result']['approved']=='mgr'
        act('pay',table='One',card=100,cash=0,ref='QA-A')
        denied('pay',table='One',card=100,cash=0,ref='QA-A')
        denied('cancel',table='One',reason='QA')
        denied('close',cash=100,card=100)
        act('pay',table='One',card=0,cash=300)
        denied('kitchen',table='One',station='Kitchen')
        r.sessions['QA']=('mgr',time.monotonic())
        act('kitchen',table='One',station='Kitchen',id=r.read()['receipts'][0]['id'])
        r.sessions['QA']=('clerk',time.monotonic())
        sh=act('close',cash=400,card=90)['result']
        assert sh['variance']==0 and sh['cardVariance']==-10
        denied('refund',cash=100,card=0)
        denied('user',name='extra')
        r.verify(r.db)
        print('PASS supervisor discount, tender reference reuse, partial payment locks, post-payment kitchen, settlement difference and cashier restrictions')
    finally:r.db.close()
