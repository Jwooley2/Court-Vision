import importlib.util, pathlib, unittest
p=pathlib.Path(__file__).with_name('validate-career-batch.py')
spec=importlib.util.spec_from_file_location('checker',p)
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
def row(**kw):
 return dict(seasons=9,games=59,points=1592,rebounds=341,assists=186,steals=69,blocks=51,fgm=622,fga=1225,three_made=None,three_attempted=None,ftm=348,fta=424)|kw
class TestTolerance(unittest.TestCase):
 def test_exact(self):self.assertEqual(m.compare_reference(row(),row())['status'],'exact')
 def test_gervin(self):
  r=m.compare_reference(row(blocks=50),row(),True)
  self.assertEqual(r['status'],'minor');self.assertEqual(r['differences']['blocks'],{'provider':50,'reference':51})
 def test_user_example(self):self.assertEqual(m.compare_reference(row(blocks=474),row(blocks=475),True)['status'],'minor')
 def test_archive_not_automatically_tolerant(self):self.assertEqual(m.compare_reference(row(blocks=50),row())['status'],'hold')
 def test_large_gap(self):self.assertEqual(m.compare_reference(row(assists=100),row(),True)['status'],'hold')
 def test_games(self):self.assertEqual(m.compare_reference(row(games=58),row(),True)['status'],'hold')
 def test_missing(self):self.assertEqual(m.compare_reference(row(blocks=None),row(),True)['status'],'hold')
 def test_low_count(self):self.assertEqual(m.compare_reference(row(blocks=0),row(blocks=1),True)['status'],'hold')
 def test_many_fields(self):self.assertEqual(m.compare_reference(row(blocks=50,steals=68,rebounds=340),row(),True)['status'],'hold')
 def test_percentage(self):
  a=row(ftm=50,fta=100);b=row(ftm=51,fta=100)
  self.assertEqual(m.compare_reference(a,b,True)['status'],'hold')
 def test_two_units(self):self.assertEqual(m.compare_reference(row(blocks=474),row(blocks=476),True)['status'],'minor')
if __name__=='__main__':unittest.main()
