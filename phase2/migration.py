import os,tempfile,json,sys
with tempfile.TemporaryDirectory() as folder:
    os.environ['SONRISA_HOME']=folder
    import register as r
    r.BACK.mkdir()
    r.db=r.connect()
    s=r.initial()
    b=json.loads(sys.stdin.buffer.read().decode())
    details=r.execute(s,'QA','migrate',b,r.uid())
    r.commit(s,'QA','migrate',r.uid(),details)
    r.db.close()
    r.db=r.connect()
    recovered=r.read()
    assert recovered['legacy']==b['legacy']
    assert recovered['stock']['Bar']['piton']==11000
    assert recovered['legacy']['orders'][0]['totals']['total']==50
    print('PASS Phase I migration, closed receipt archive and stock after reopen')
    r.db.close()
