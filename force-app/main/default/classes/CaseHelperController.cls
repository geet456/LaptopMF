public with sharing class CaseHelperController {

    public class ArticleWrapper {
        @AuraEnabled public String title;
        @AuraEnabled public String summary;
        @AuraEnabled public String url;
        public ArticleWrapper(String t, String s, String u){
            this.title = t; this.summary = s; this.url = u;
        }
    }

    private static Map<String, List<String>> productByFamily = new Map<String, List<String>>{
        'Desktop' => new List<String>{'OptiDesk','PowerStation'},
        'Laptop' => new List<String>{'NotePro','AirBook','SwiftX','UltraBook'},
        'Tablet' => new List<String>{'TabMini','TabPro'}
    };
    
    private static Map<String, List<String>> issueByProduct = new Map<String, List<String>>{
        'OptiDesk'=> new List<String>{'Screen flicker','Battery issue'},
        'PowerStation'=> new List<String>{'Overheating','Slow performance'},
        'NotePro'=> new List<String>{'Keyboard problem','Wifi disconnect'},
        'AirBook'=> new List<String>{'Battery drain','Slow boot'},
        'SwiftX'=> new List<String>{'Screen glitch','App crash'},
        'UltraBook'=> new List<String>{'Overheating','USB not detected'},
        'TabMini'=> new List<String>{'Touch unresponsive'},
        'TabPro'=> new List<String>{'Battery drain','Wifi issue'}
    };

    @AuraEnabled(cacheable=true)
    public static List<String> getFamilyPicklist(){
        return new List<String>{'Desktop','Laptop','Tablet'};
    }

    @AuraEnabled(cacheable=true)
    public static List<String> getProductNames(String family){
        if(productByFamily.containsKey(family)) return productByFamily.get(family);
        return new List<String>();
    }

    @AuraEnabled(cacheable=true)
    public static List<String> getIssueTypes(String product){
        if(issueByProduct.containsKey(product)) return issueByProduct.get(product);
        return new List<String>();
    }

    @AuraEnabled(cacheable=true)
    public static List<ArticleWrapper> getRelevantArticles(String family, String product, String issue){
        List<ArticleWrapper> articles = new List<ArticleWrapper>();
        if(String.isNotBlank(issue)){
            articles.add(new ArticleWrapper('Fixing ' + issue,'Step by step guide to resolve ' + issue,'https://example.com/'+issue.replace(' ','-')));
            articles.add(new ArticleWrapper(issue + ' FAQ','Common questions about ' + issue,'https://example.com/faq-'+issue.replace(' ','-')));
        } else if(String.isNotBlank(product)){
            articles.add(new ArticleWrapper('Overview of ' + product,'Everything you need to know about ' + product,'https://example.com/'+product));
        } else if(String.isNotBlank(family)){
            articles.add(new ArticleWrapper(family + ' troubleshooting','General tips for ' + family,'https://example.com/'+family));
        }
        return articles;
    }

    @AuraEnabled
    public static Id createCaseRecord(String family, String product, String issue){
        Case c = new Case(
            Subject = 'Support Request - ' + product + ' (' + family + ')',
            Description = 'Selected: Family=' + family + ', Product=' + product + ', Issue=' + issue
        );
        insert c;
        return c.Id;
    }
}
